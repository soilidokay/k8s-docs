# Các trường hợp đặc thù & Pattern thực chiến trong Kubernetes

> Sau khi hiểu từng thành phần đơn lẻ, bước nâng tầm tiếp theo là **kết hợp chúng** để giải quyết các bài toán vận hành thực tế. Dưới đây là 8 tình huống đặc thù kinh điển.

---

## Tình huống 1: Deploy phiên bản mới Zero-Downtime (không rớt 1 request)

- **Bài toán:** Mỗi lần deploy bản mới, người dùng gặp lỗi `502 Bad Gateway` trong vài giây.
- **Giải pháp K8s:** Kết hợp `Deployment` (`maxUnavailable: 0`) + **`readinessProbe`** + **`preStop` hook** (chờ vài giây để kube-proxy/Ingress kịp gỡ IP Pod cũ trước khi container tắt).

```yaml
spec:
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    spec:
      containers:
        - name: api
          image: my-api:v2
          readinessProbe:
            httpGet: { path: /health/ready, port: 8080 }
            periodSeconds: 5
          lifecycle:
            preStop:
              exec:
                command: ["sh", "-c", "sleep 5"]
```

---

## Tình huống 2: Traffic tăng đột biến (Flash Sale / Giờ cao điểm)

- **Bài toán:** Ngày thường chỉ cần 2 Pod, nhưng lúc 12h trưa lượng truy cập tăng gấp 5 lần làm sập hệ thống.
- **Giải pháp K8s:** **`resources.requests`** + **`HorizontalPodAutoscaler (HPA)`** (tự scale theo CPU) + **`PodDisruptionBudget (PDB)`** (đảm bảo khi bảo trì Node luôn còn tối thiểu số Pod sống).

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: order-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: order-api
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

> **Lưu ý:** Bắt buộc phải bật **`metrics-server`** và khai báo **`resources.requests.cpu`** trong Deployment thì HPA mới tính được phần trăm `%`!

---

## Tình huống 3: App cần DB sẵn sàng hoặc thu thập log riêng

- **Bài toán:** App chính boot lên bị crash vì Database chưa kịp khởi động; hoặc cần gửi file log nội bộ ra ngoài mà không sửa code app.
- **Giải pháp K8s:** **`initContainers`** (chạy xong trước khi app start) và **Sidecar container** (chạy song song, dùng chung Volume).

---

## Tình huống 4: Database / Message Queue cần định danh & ổ đĩa riêng

- **Bài toán:** Nếu dùng `Deployment` cho PostgreSQL/Kafka replica, mọi Pod bị gộp tên ngẫu nhiên và tranh chấp chung 1 PVC.
- **Giải pháp K8s:** **`StatefulSet`** + **Headless Service (`clusterIP: None`)** + **`volumeClaimTemplates`** (mỗi bản sao `db-0`, `db-1` sở hữu 1 DNS và 1 PVC cố định).

---

## Tình huống 5: Ép Pod chạy đúng Node GPU/SSD & chống dồn Pod về 1 Node

- **Bài toán:**
  1. Model AI bắt buộc chạy trên Node có GPU, không cho web thường chiếm chỗ.
  2. 3 bản sao API không được nằm chung hết trên 1 Node (chết 1 máy = sập toàn bộ).
- **Giải pháp K8s:**
  - **`Taints & Tolerations`**: "Đánh dấu" Node GPU để đuổi các Pod không có Toleration tương ứng.
  - **`nodeSelector` / `NodeAffinity`**: Hút Pod GPU về đúng Node có nhãn `gpu: "true"`.
  - **`PodAntiAffinity`**: Rải đều 3 Pod API lên 3 Worker Node khác nhau.

```yaml
spec:
  affinity:
    podAntiAffinity:
      preferredDuringSchedulingIgnoredDuringExecution:
        - weight: 100
          podAffinityTerm:
            topologyKey: kubernetes.io/hostname
            labelSelector:
              matchLabels:
                app: order-api
```

---

## Tình huống 6: Cô lập tài nguyên nhiều Team trên chung 1 cụm (Multi-tenant)

- **Bài toán:** Team A deploy lỗi ngốn sạch RAM làm sập luôn dịch vụ của Team B.
- **Giải pháp K8s:** **`Namespace`** riêng từng team + **`ResourceQuota`** (khóa trần CPU/RAM/số Pod) + **`NetworkPolicy` (Default Deny)** + **`RBAC`** (mỗi team chỉ xem/sửa Namespace của mình).

```yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: team-a-quota
  namespace: team-a
spec:
  hard:
    requests.cpu: "4"
    requests.memory: 8Gi
    pods: "20"
```

---

## Tình huống 7: Backup định kỳ & Chạy Batch Processing

- **Bài toán:** Cần dump database lúc 2h sáng mỗi ngày, đảm bảo nếu job hôm trước chưa xong thì không được chạy chồng thêm job mới.
- **Giải pháp K8s:** **`CronJob`** với `concurrencyPolicy: Forbid` và `restartPolicy: OnFailure`.

---

## Tình huống 8: Container cần bind port `< 1024` hoặc chỉnh `iptables` nhưng cấm chạy `root` / `privileged`

- **Bài toán:** Web server cần nghe cổng `80`/`443` hoặc `initContainer` của Service Mesh/VPN cần cấu hình `iptables`, nhưng chuẩn bảo mật công ty **nghiêm cấm** `privileged: true` và chạy bằng `root`.
- **Giải pháp K8s:** Dùng **`securityContext`** với nguyên tắc **Least Privilege**: tước toàn bộ quyền Linux mặc định (`drop: ["ALL"]`), khóa leo thang đặc quyền (`allowPrivilegeEscalation: false`) và **chỉ xin đúng capability cần thiết** (`NET_BIND_SERVICE` cho web, hoặc `NET_ADMIN` đặt riêng ở `initContainer`).

```yaml
spec:
  initContainers:
    - name: net-setup
      image: busybox:1.36
      command: ["sh", "-c", "echo Configure iptables rules here"]
      securityContext:
        allowPrivilegeEscalation: false
        capabilities:
          drop: ["ALL"]
          add: ["NET_ADMIN"]          # Chỉ initContainer mới được cấp NET_ADMIN
  containers:
    - name: web
      image: nginxinc/nginx-unprivileged:1.27-alpine
      ports:
        - containerPort: 80
      securityContext:
        runAsNonRoot: true
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop: ["ALL"]
          add: ["NET_BIND_SERVICE"]   # Container chính chỉ xin quyền bind port < 1024
```
