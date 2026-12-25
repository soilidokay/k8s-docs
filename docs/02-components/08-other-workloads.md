# StatefulSet, DaemonSet & Job/CronJob

> **TL;DR — Đọc vị trong 30 giây:**
> Ngoài `Deployment` (dành cho web/API stateless), K8s cung cấp 3 bộ điều phối Pod chuyên biệt:
> - **`StatefulSet`**: app có trạng thái (DB, Kafka) cần tên & ổ đĩa riêng cố định.
> - **`DaemonSet`**: chạy đúng 1 Pod trên **mỗi Node** (log, monitoring).
> - **`Job` / `CronJob`**: chạy tác vụ hữu hạn đến khi xong rồi dừng (migration, backup).

---

## 1. StatefulSet (Cho ứng dụng Stateful)

Khác với `Deployment` (tạo Pod tên ngẫu nhiên dùng chung cấu hình), **`StatefulSet`** đảm bảo:
- **Tên Pod cố định, có thứ tự**: `db-0`, `db-1`, `db-2`.
- **DNS định danh ổn định** (khi kết hợp Headless Service `clusterIP: None`): `db-0.db-headless.default.svc.cluster.local`.
- **Mỗi Pod có 1 PVC riêng biệt** thông qua `volumeClaimTemplates`. Khi `db-0` chết và sống lại, nó gắn lại **đúng ổ đĩa cũ** của `db-0`.

```yaml
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
spec:
  serviceName: postgres-headless
  replicas: 2
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
        - name: postgres
          image: postgres:16-alpine
          ports:
            - containerPort: 5432
          volumeMounts:
            - name: pgdata
              mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:
    - metadata:
        name: pgdata
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 5Gi
```

---

## 2. DaemonSet (1 Pod trên mỗi Node)

Khi bạn thêm 1 Worker Node mới vào cụm, **`DaemonSet`** tự động đặt 1 Pod lên Node đó — dùng cho thu thập log (`Fluent Bit`), giám sát (`node-exporter`), hoặc CNI (`Calico`).

```yaml
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: node-log-agent
spec:
  selector:
    matchLabels:
      app: log-agent
  template:
    metadata:
      labels:
        app: log-agent
    spec:
      containers:
        - name: agent
          image: fluent/fluent-bit:3.1
```

> Lưu ý: `DaemonSet` **không** có trường `replicas` — số lượng Pod luôn tự động bằng số Node hợp lệ trong cụm.

---

## 3. Job & CronJob (Tác vụ chạy xong rồi kết thúc)

- **`Job`**: Chạy 1 lần cho đến khi hoàn thành (`Completed`).
- **`CronJob`**: Tạo `Job` định kỳ theo biểu thức cron (`"0 2 * * *"` = 2 giờ sáng mỗi ngày).

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: nightly-db-backup
spec:
  schedule: "0 2 * * *"
  concurrencyPolicy: Forbid
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 3
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: backup
              image: busybox:1.36
              command: ["sh", "-c", "echo Running backup at $(date)"]
```

| Trường quan trọng | Giải thích |
| --- | --- |
| `schedule` | Biểu thức cron 5 trường (`phút giờ ngày tháng thứ`). |
| `concurrencyPolicy` | `Allow` (cho phép chạy chồng), `Forbid` (bỏ qua nếu job cũ chưa xong — khuyến nghị cho backup), `Replace` (hủy job cũ). |
| `restartPolicy` | Với Job/CronJob bắt buộc là `OnFailure` hoặc `Never` (không được để `Always`). |

---

## Lệnh `kubectl` thông dụng

```bash
kubectl get sts,ds,job,cronjob
kubectl create job manual-backup --from=cronjob/nightly-db-backup
kubectl logs job/manual-backup
```
