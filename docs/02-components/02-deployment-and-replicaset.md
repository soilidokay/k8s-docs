# Deployment & ReplicaSet

> **TL;DR — Đọc vị trong 30 giây:**
> **`Deployment`** là bộ quản lý cấp cao cho các ứng dụng **Stateless** (web, API). Nó tự động tạo ra **`ReplicaSet`** để luôn duy trì đúng số bản sao Pod mong muốn, đồng thời hỗ trợ **Rolling Update** (cập nhật không downtime) và **Rollback** tức thì.

---

## Mối quan hệ phân cấp

```text
Deployment (Quản lý phiên bản, Rolling Update & Rollback)
    |
    +---> ReplicaSet v2 (Đang chạy: 3 Pods mới)
    |         +--> Pod 1   +--> Pod 2   +--> Pod 3
    |
    +---> ReplicaSet v1 (Lưu lịch sử: 0 Pods cũ - dùng để Rollback)
```

---

## Nó làm được gì?

- **Self-healing**: 1 Pod chết → ReplicaSet phát hiện thiếu số lượng và tạo Pod thay thế ngay lập tức.
- **Scaling**: Thay đổi `replicas` từ 2 lên 10 để đáp ứng lưu lượng tăng đột biến.
- **Rolling Update (Zero-downtime)**: Tạo Pod phiên bản mới, chờ `readinessProbe` báo OK rồi mới tắt dần Pod cũ.
- **Rollback**: Phiên bản mới bị lỗi? Quay về bản cũ ổn định trong 1 giây bằng `kubectl rollout undo`.

---

## Cấu trúc file YAML chuẩn & Giải thích từng trường

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-deployment
  labels:
    app: web
spec:
  replicas: 3
  revisionHistoryLimit: 5
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: nginx:1.27-alpine
          ports:
            - containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: 80
            initialDelaySeconds: 3
            periodSeconds: 5
```

| Trường cấu hình | Giải thích ngắn gọn |
| --- | --- |
| `apiVersion: apps/v1` | Deployment thuộc nhóm API `apps/v1` (không phải `v1`). |
| `spec.replicas` | Số lượng bản sao Pod luôn mong muốn chạy đồng thời. |
| `spec.revisionHistoryLimit` | Số ReplicaSet cũ giữ lại để có thể Rollback. |
| `spec.strategy.type` | `RollingUpdate` (mặc định, cập nhật cuốn chiếu) hoặc `Recreate` (tắt hết bản cũ rồi mới bật bản mới). |
| `rollingUpdate.maxSurge` | Số Pod **tối đa được tạo vượt** `replicas` trong lúc cập nhật (vd: `1` hoặc `25%`). |
| `rollingUpdate.maxUnavailable` | Số Pod **tối đa được phép ngừng hoạt động** trong lúc cập nhật (`0` = giữ nguyên 100% năng lực phục vụ). |
| `spec.selector.matchLabels` | Nhãn dùng để nhận diện Pod nào thuộc quyền quản lý của Deployment này. |
| `spec.template` | "Khuôn đúc" Pod (gần giống hệt 1 file YAML Pod, bỏ `apiVersion` và `kind`). **Bắt buộc** `template.metadata.labels` phải khớp với `selector.matchLabels`. |

---

## Lệnh `kubectl` thông dụng & Lưu ý

```bash
kubectl apply -f deployment.yaml
kubectl scale deployment web-deployment --replicas=5
kubectl set image deployment/web-deployment web=nginx:1.28-alpine
kubectl rollout status deployment/web-deployment
kubectl rollout history deployment/web-deployment
kubectl rollout undo deployment/web-deployment
kubectl rollout restart deployment/web-deployment
```

- **Lưu ý thực tế:**
  - Luôn kết hợp `maxUnavailable: 0` với `readinessProbe` chuẩn thì Rolling Update mới thực sự không rớt request nào.
  - Sửa `ConfigMap` hoặc `Secret` không tự làm Deployment tạo lại Pod — hãy dùng `kubectl rollout restart`.
