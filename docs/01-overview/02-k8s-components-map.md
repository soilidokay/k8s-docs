# Bản đồ toàn cảnh các thành phần trong Kubernetes

> Thay vì cố nhớ hàng chục từ khóa rời rạc, hãy gom toàn bộ các thành phần K8s thành **4 nhóm chức năng xoay quanh Pod**. Khi gặp một bài toán thực tế, bạn chỉ cần hỏi: *"Bài toán này thuộc nhóm nào?"*

---

## Bức tranh tổng thể 4 nhóm xoay quanh Pod

```text
                         +-------------------------------+
                         |   4. Governance & Security    |
                         |   Namespace · RBAC · Quota    |
                         +---------------+---------------+
                                         |
  +--------------------------+           v           +---------------------------+
  |   2. Networking          |    +-------------+    |   3. Config & Storage     |
  |   Service · Ingress      |--->|    POD      |<---|   ConfigMap · Secret      |
  |   NetworkPolicy · DNS    |    |  (Cốt lõi)  |    |   Volume · PV · PVC · SC  |
  +--------------------------+    +------+------+    +---------------------------+
                                         ^
                                         |
                         +---------------+---------------+
                         |   1. Workload Controllers     |
                         |   Deployment · ReplicaSet     |
                         |   StatefulSet · DaemonSet     |
                         |   Job · CronJob               |
                         +-------------------------------+
```

---

## Nhóm 1: Workload Controllers (Quản lý vòng đời Pod)

Bạn hiếm khi tạo trực tiếp một Pod lẻ trên môi trường thực tế. Bạn giao việc đó cho các Controller:

| Thành phần | Quản lý loại ứng dụng nào? | Ví dụ thực tế |
| --- | --- | --- |
| **`Pod`** | Đơn vị nhỏ nhất chạy container | Chạy test nhanh, debug |
| **`ReplicaSet`** | Đảm bảo luôn có đủ N bản sao Pod giống hệt nhau | Thành phần ẩn do Deployment quản lý |
| **`Deployment`** | Ứng dụng Stateless (không giữ trạng thái cục bộ), hỗ trợ Rolling Update & Rollback | Web Frontend, REST API, Worker |
| **`StatefulSet`** | Ứng dụng Stateful cần tên định danh cố định (`db-0`, `db-1`) và ổ đĩa riêng | PostgreSQL, MySQL, Kafka, Redis |
| **`DaemonSet`** | Đảm bảo **mỗi Node** luôn chạy đúng 1 bản sao Pod | Log collector (Fluentd), Monitoring agent |
| **`Job`** | Tác vụ chạy một lần đến khi hoàn thành rồi kết thúc | DB Migration, xuất báo cáo |
| **`CronJob`** | Tác vụ lặp lại theo lịch biểu giống `crontab` | Backup database hàng đêm |

---

## Nhóm 2: Networking (Kết nối & Bảo mật mạng)

| Thành phần | Vai trò cốt lõi |
| --- | --- |
| **`Service`** | Cung cấp địa chỉ IP ảo (`ClusterIP`) & DNS nội bộ cố định đứng trước nhóm Pod phù du |
| **`Ingress`** | Định tuyến HTTP/HTTPS từ bên ngoài vào các `Service` dựa trên Domain (`api.example.com`) và Path (`/v1`) |
| **`NetworkPolicy`** | Firewall tầng Pod: quy định Pod nào được phép gọi vào (**Ingress**) hoặc gọi ra (**Egress**) |
| **`CoreDNS`** *(Add-on hệ thống)* | Máy chủ DNS nội bộ giúp Pod gọi nhau bằng tên `ten-service` thay vì nhớ IP |

---

## Nhóm 3: Config & Storage (Cấu hình & Lưu trữ bền vững)

| Thành phần | Vai trò cốt lõi |
| --- | --- |
| **`ConfigMap`** | Lưu cấu hình không nhạy cảm (biến môi trường, file `nginx.conf`, URL API...) tách khỏi image |
| **`Secret`** | Lưu dữ liệu nhạy cảm (password, API key, TLS certificate) dạng mã hóa Base64 |
| **`Volume`** | Ổ đĩa gắn vào Pod (dùng chung giữa các container trong cùng Pod) |
| **`PersistentVolume (PV)`** | Tài nguyên ổ đĩa thực tế trong cụm do quản trị viên hoặc hệ thống cung cấp |
| **`PersistentVolumeClaim (PVC)`** | "Phiếu yêu cầu" dung lượng ổ đĩa do Pod/ứng dụng gửi lên để gắn vào PV |
| **`StorageClass (SC)`** | "Khuôn mẫu" tự động cấp phát PV động (Dynamic Provisioning) khi có PVC mới |

---

## Nhóm 4: Governance, Scheduling & Scaling (Quản trị & Mở rộng)

| Thành phần | Vai trò cốt lõi |
| --- | --- |
| **`Namespace`** | Chia tách một cụm K8s vật lý thành nhiều không gian ảo (`dev`, `staging`, `prod`) |
| **`RBAC`** (`Role`, `ClusterRole`, `RoleBinding`, `ServiceAccount`) | Phân quyền: ai / Pod nào được phép thao tác gì lên API Server |
| **`SecurityContext & Capabilities`** | Giới hạn quyền nhân Linux trong container (`runAsNonRoot`, `drop: ["ALL"]`, `add: [...]`) |
| **`ResourceQuota` / `LimitRange`** | Giới hạn tổng CPU/RAM/số Pod mỗi Namespace được phép tiêu thụ |
| **`HPA`** *(HorizontalPodAutoscaler)* | Tự động tăng/giảm số lượng Pod của Deployment khi CPU/RAM tăng giảm |
| **`PDB`** *(PodDisruptionBudget)* | Cam kết giữ tối thiểu số Pod sống khi bảo trì Node |

---

## Cách đọc bản đồ này khi học Phần 2

Ở **Phần 2**, chúng ta sẽ mổ xẻ lần lượt từng mảnh ghép quan trọng nhất theo đúng một khuôn mẫu:
1. **TL;DR (Đọc vị trong 30 giây)**
2. **Nó làm được gì?**
3. **Cấu trúc file YAML chuẩn & giải thích từng trường**
4. **Lệnh `kubectl` thông dụng & lưu ý thực tế**
