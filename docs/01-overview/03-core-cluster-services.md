# Các dịch vụ nền tảng luôn hiện hữu trong Kubernetes

> Trước khi ứng dụng của bạn chạy được, bên dưới mỗi cụm K8s luôn có **2 tầng thành phần hệ thống** hoạt động âm thầm 24/7: **Control Plane / Worker Node** và các **dịch vụ nền tảng (CNI Network, CoreDNS, Metrics Server, Ingress Controller)**.

---

## 1. Kiến trúc Control Plane & Worker Node

```text
+----------------------- CONTROL PLANE (Bộ não) -----------------------+
|  [kube-apiserver] <---> [etcd]  (Cơ sở dữ liệu lưu trạng thái cụm)   |
|         ^        \                                                   |
|         |         +---> [kube-scheduler]  (Chọn Node đặt Pod)        |
|         +-------------> [kube-controller-manager] (Reconciliation)   |
+---------------------------------+------------------------------------+
                                  |  HTTPS (6443)
+---------------------------------v------------------------------------+
|                        WORKER NODE (Cơ bắp)                          |
|  [kubelet] (Nhận lệnh tạo/giám sát Pod)                              |
|  [kube-proxy] (Cấu hình iptables/IPVS cho Service)                   |
|  [Container Runtime: containerd / CRI-O] (Thực sự chạy container)    |
|  [Pod A]  [Pod B]  [Pod C]  <--- Mạng kết nối qua CNI Plugin         |
+----------------------------------------------------------------------+
```

### Control Plane (Bộ não điều phối)
- **`kube-apiserver`**: Cổng giao tiếp duy nhất của cả cụm. Mọi lệnh `kubectl` lẫn giao tiếp nội bộ đều đi qua đây.
- **`etcd`**: Kho lưu trữ Key-Value chứa **toàn bộ sự thật (Desired & Actual State)** của cụm. Mất `etcd` không có backup = mất cấu hình cụm.
- **`kube-scheduler`**: Theo dõi các Pod mới chưa có Node, chấm điểm dựa trên CPU/RAM/Affinity/Taints rồi chọn Node phù hợp nhất.
- **`kube-controller-manager`**: Chứa hàng chục vòng lặp Reconciliation (Deployment Controller, ReplicaSet Controller, Node Controller...) đảm bảo cụm luôn đúng như bạn khai báo.

### Worker Node (Nơi thực thi Pod)
- **`kubelet`**: Đặc vụ chạy trên từng Node, nhận danh sách Pod từ API Server và ra lệnh cho Container Runtime khởi chạy, đồng thời báo cáo sức khỏe (Probes) về lại.
- **`kube-proxy`**: Quản lý quy tắc mạng (iptables / IPVS) trên mỗi Node để định tuyến lưu lượng từ **Service IP** tới đúng **Pod IP**.
- **`Container Runtime`** (phổ biến là `containerd`): Phần mềm trực tiếp tải image và chạy container.

---

## 2. Các dịch vụ hệ thống sống còn luôn hiện hữu trong cụm

Nếu chỉ có Control Plane và Worker Node, cụm **vẫn chưa thể giao tiếp hoàn chỉnh**. Luôn có các dịch vụ hạ tầng sau nằm trong namespace `kube-system` (hoặc namespace riêng):

### A. CNI Network Plugin (Container Network Interface)
K8s đặt ra quy tắc: **mọi Pod phải có IP riêng và gọi được trực tiếp cho mọi Pod khác trên mọi Node mà không cần NAT**. K8s không tự cài đặt mạng đó — nó nhường cho **CNI Plugin**:
- **Flannel**: Nhẹ, đơn giản, dễ học (dùng VXLAN overlay), *không* hỗ trợ `NetworkPolicy`.
- **Calico**: Phổ biến nhất trong thực tế & MicroK8s; hỗ trợ tốt **`NetworkPolicy`** và BGP.
- **Cilium**: Hiện đại dựa trên eBPF, hiệu năng rất cao, hỗ trợ quan sát mạng sâu.

> **Lưu ý quan trọng:** Nếu chưa cài CNI, các Node sẽ ở trạng thái **`NotReady`** và Pod mạng không thể giao tiếp.

### B. CoreDNS (Hệ thống tên miền nội bộ)
- Luôn chạy dưới dạng Deployment `coredns` trong namespace `kube-system`.
- Tự động tạo bản ghi DNS cho mọi `Service` mới theo mẫu chuẩn:
  ```text
  <ten-service>.<namespace>.svc.cluster.local
  ```
- Nhờ CoreDNS, Pod frontend chỉ cần gọi `http://backend-svc` (cùng namespace) hoặc `http://backend-svc.api.svc.cluster.local` (khác namespace) mà **không bao giờ phải hardcode IP Pod**.

### C. Metrics Server
- Thu thập chỉ số CPU & RAM thời gian thực từ `kubelet` trên mọi Node.
- Bắt buộc phải có nếu muốn dùng lệnh `kubectl top pods/nodes` hoặc tính năng tự động co giãn **HPA (HorizontalPodAutoscaler)**.

### D. Ingress Controller
- Tài nguyên `Ingress` (YAML) chỉ là "tờ giấy ghi quy tắc routing".
- **Ingress Controller** (phổ biến: **NGINX Ingress Controller**, **Traefik**, **HAProxy**) mới là Pod thực sự lắng nghe port 80/443, đọc các quy tắc Ingress và chuyển tiếp HTTP/HTTPS request vào đúng `Service`.

---

## 3. Luồng đi của một Request từ đầu đến cuối (End-to-End)

Hãy xem các thành phần nền tảng phối hợp ra sao trong 2 luồng kinh điển:

### Luồng 1: Từ người dùng bên ngoài gọi vào Web API
```text
[User Browser]
      |  HTTPS: https://shop.example.com/api/orders
      v
[Ingress Controller (NGINX)]   <-- Đọc rule trong tài nguyên Ingress
      |  Khớp Host/Path -> chuyển tới Service "order-svc"
      v
[Service: order-svc (ClusterIP)] <-- kube-proxy cân bằng tải qua iptables/IPVS
      |  Chọn 1 Endpoint khỏe mạnh (Pod Ready)
      v
[CNI Network Overlay]          <-- Đưa packet sang đúng Worker Node
      |
      v
[Pod: order-api-7f8d (10.244.2.19:8080)] -> Container xử lý & trả kết quả
```

### Luồng 2: Giao tiếp nội bộ giữa Pod A và Pod B
```text
[Pod A: frontend]
      |  1. Hỏi DNS: "payment-svc ở IP nào?"
      v
[CoreDNS (kube-system)]        <-- Trả về ClusterIP: 10.152.183.42
      |
      |  2. Gửi request tới 10.152.183.42:80
      v
[kube-proxy + CNI]             <-- Chọn IP thật của Pod B & kiểm tra NetworkPolicy
      |
      |  3. NetworkPolicy có cho phép Pod A -> Pod B không?
      v
[Pod B: payment-api]           <-- Nhận request (nếu hợp lệ) hoặc bị drop (nếu bị chặn)
```

---

## Kiểm tra nhanh trên cụm của bạn

Bạn có thể xem toàn bộ các dịch vụ hệ thống đang chạy bằng 1 lệnh duy nhất:

```bash
kubectl get pods -n kube-system
```

Ở bài tiếp theo, chúng ta sẽ học cách **đọc và viết chuẩn kiến trúc file YAML** trong Kubernetes.
