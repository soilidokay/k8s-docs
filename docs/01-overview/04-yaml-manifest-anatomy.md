# Kiến trúc file YAML trong Kubernetes

> Hầu hết mọi tài nguyên trong Kubernetes — từ `Pod`, `Deployment`, `Service` đến `NetworkPolicy` — đều được định nghĩa bằng **một khuôn mẫu YAML gồm đúng 4 khối gốc**. Thuộc lòng 4 khối này là bạn đọc được 80% mọi file YAML K8s ngoài thực tế.

---

## 4 khối bắt buộc (và 1 khối do K8s tự quản lý)

```yaml
apiVersion: v1              # 1. Phiên bản API chứa loại tài nguyên này
kind: Pod                   # 2. Loại tài nguyên muốn tạo
metadata:                   # 3. Định danh: tên, namespace, labels, annotations
  name: my-web-pod
  namespace: default
  labels:
    app: web
    env: learning
spec:                       # 4. Desired State: bạn muốn nó chạy như thế nào?
  containers:
    - name: nginx
      image: nginx:1.27-alpine
      ports:
        - containerPort: 80
# status:                   # 5. Actual State: K8s tự ghi khi chạy (không viết tay)
```

| Khối | Ý nghĩa cốt lõi | Ai viết? |
| --- | --- | --- |
| **`apiVersion`** | Chọn nhóm & phiên bản API của K8s (vd: `v1`, `apps/v1`, `networking.k8s.io/v1`) | Người dùng |
| **`kind`** | Tên loại đối tượng (`Pod`, `Deployment`, `Service`, `ConfigMap`...) | Người dùng |
| **`metadata`** | Thông tin nhận diện (`name`, `namespace`, `labels`, `annotations`) | Người dùng |
| **`spec`** | Đặc tả **trạng thái mong muốn** (mỗi `kind` có schema `spec` riêng) | Người dùng |
| **`status`** | Báo cáo **trạng thái thực tế** hiện tại của đối tượng trong cụm | **K8s tự cập nhật** |

---

## Bảng `apiVersion` thường gặp (chỉ cần nhớ 4 dòng này)

| Nhóm API (`apiVersion`) | Các tài nguyên (`kind`) phổ biến |
| --- | --- |
| **`v1`** (Core group) | `Pod`, `Service`, `ConfigMap`, `Secret`, `Namespace`, `PersistentVolume`, `PersistentVolumeClaim`, `ServiceAccount` |
| **`apps/v1`** | `Deployment`, `ReplicaSet`, `StatefulSet`, `DaemonSet` |
| **`batch/v1`** | `Job`, `CronJob` |
| **`networking.k8s.io/v1`** | `Ingress`, `NetworkPolicy` |
| **`rbac.authorization.k8s.io/v1`** | `Role`, `ClusterRole`, `RoleBinding`, `ClusterRoleBinding` |
| **`autoscaling/v2`** | `HorizontalPodAutoscaler` |

> **Mẹo tra cứu không cần nhớ thuộc lòng:** chạy `kubectl api-resources` trên terminal.

---

## Sợi dây kết nối vạn vật: `Labels` & `Selectors`

Trong Kubernetes, `Deployment`, `Service` và `NetworkPolicy` **không** trỏ cứng vào tên từng Pod (vì Pod phù du và đổi tên liên tục!). Chúng tìm đến Pod thông qua **nhãn (`labels`)** và **bộ lọc (`selector`)**.

```yaml
# Phía Pod: gắn nhãn
metadata:
  labels:
    app: order-api
    tier: backend
    env: prod

# Phía Service (hoặc NetworkPolicy / Deployment): lọc theo nhãn
spec:
  selector:
    app: order-api
    tier: backend
```

- **Quy tắc khớp**: Pod được chọn nếu nó chứa **đầy đủ tất cả** các cặp key-value trong `selector` (có thể có thêm nhãn khác cũng không sao).
- **`labels` vs `annotations`**:
  - `labels`: Dùng để **nhóm, lọc và kết nối** giữa các tài nguyên (index để query nhanh).
  - `annotations`: Dùng để **đính kèm metadata phụ** cho công cụ/con người đọc (ví dụ cấu hình riêng cho NGINX Ingress, ghi chú phiên bản, người deploy) — *không* dùng làm selector.

---

## Quy tắc viết YAML để không bao giờ bị lỗi cú pháp

1. **Thụt lề bằng dấu cách (Spaces)** — thường là **2 spaces**. **Tuyệt đối không dùng phím Tab**.
2. **Dấu gạch ngang `-`** biểu thị một phần tử trong **danh sách (List/Array)**.
3. **Chuỗi dễ bị hiểu nhầm là số hoặc boolean** (như `"yes"`, `"no"`, `"true"`, `"00123"`, `"1.20"`) hãy đặt trong dấu ngoặc kép `""`.
4. **Gộp nhiều tài nguyên trong 1 file**: ngăn cách bằng 3 dấu gạch ngang `---`.

---

## Mẹo dùng `kubectl` sinh YAML mẫu & tra cứu schema

Thay vì gõ tay từ đầu, hãy tận dụng công cụ sinh khung YAML ngay trên terminal:

```bash
# Sinh file YAML chuẩn cho Pod mà không tạo thật lên cụm
kubectl run demo --image=nginx:alpine --dry-run=client -o yaml > pod.yaml

# Tra cứu giải thích chính chủ từng trường trong Deployment
kubectl explain deployment.spec.strategy
kubectl explain pod.spec.containers.livenessProbe
```

Hoàn tất Phần 1! Bây giờ bạn đã nắm trọn tư duy cốt lõi, bản đồ thành phần, dịch vụ nền tảng và cách đọc YAML. Sang **Phần 2**, chúng ta sẽ **giải phẫu chi tiết từng thành phần** một cách trực diện nhất.
