# Hướng dẫn chi tiết dựng cụm bằng MicroK8s

> **Mục tiêu:** Trong ~10 phút, bạn sẽ có một cụm Kubernetes hoàn chỉnh chạy trên Ubuntu (hoặc Linux VM / WSL2) với đầy đủ **CoreDNS**, **Calico CNI (hỗ trợ NetworkPolicy)**, **NGINX Ingress**, **StorageClass mặc định** và **Metrics Server**.

---

## Yêu cầu tối thiểu

- **OS**: Ubuntu 22.04 / 24.04 LTS (hoặc Linux có `snapd`).
- **Cấu hình khuyến nghị**: 2 vCPU, **4 GB RAM**, 20 GB Disk trống (tối thiểu 2 GB RAM).
- **Mạng**: có kết nối Internet để tải image lần đầu.

---

## Bước 1: Cài đặt MicroK8s qua Snap

```bash
sudo snap install microk8s --classic --channel=1.31/stable
```

Cấp quyền cho user hiện tại dùng `microk8s` mà không cần `sudo`:

```bash
sudo usermod -a -G microk8s $USER
sudo chown -f -R $USER ~/.kube
newgrp microk8s
```

Kiểm tra cụm đã sẵn sàng:

```bash
microk8s status --wait-ready
```

---

## Bước 2: Cấu hình alias `kubectl` cho tiện thao tác

Để gõ thẳng `kubectl` thay vì `microk8s kubectl`:

```bash
# Cách 1: Dùng alias trong ~/.bashrc
echo "alias kubectl='microk8s kubectl'" >> ~/.bashrc
echo "alias helm='microk8s helm3'" >> ~/.bashrc
source ~/.bashrc

# Cách 2 (khuyên dùng nếu dùng kèm k9s, Lens): xuất kubeconfig chuẩn
mkdir -p ~/.kube
microk8s config > ~/.kube/config
chmod 600 ~/.kube/config
```

Kiểm tra Node đầu tiên:

```bash
kubectl get nodes -o wide
```

---

## Bước 3: Bật các Add-on thiết yếu

```bash
microk8s enable dns ingress hostpath-storage metrics-server
```

| Add-on | Vai trò trong bài giảng |
| --- | --- |
| **`dns`** | Cài đặt **CoreDNS** để Pod phân giải tên `Service` nội bộ. |
| **`ingress`** | Cài đặt **NGINX Ingress Controller** lắng nghe cổng 80/443. |
| **`hostpath-storage`** | Tạo `StorageClass` mặc định tên `microk8s-hostpath` phục vụ `PVC`. |
| **`metrics-server`** | Thu thập CPU/RAM để chạy `kubectl top` và `HPA`. |

Tùy chọn bật thêm giao diện web trực quan (rất thích hợp khi demo giảng dạy):

```bash
microk8s enable dashboard
microk8s dashboard-proxy
```

Chờ toàn bộ Pod hệ thống lên trạng thái `Running`:

```bash
kubectl get pods -A
```

> **Lưu ý về CNI & NetworkPolicy:** MicroK8s mặc định sử dụng **Calico CNI**, vì vậy bạn có thể thực hành **`NetworkPolicy`** ngay lập tức mà không cần cài thêm plugin mạng.

---

## Bước 4 (Tùy chọn): Mở rộng cụm Multi-Node

Nếu có 2 hoặc 3 máy ảo Ubuntu cùng mạng LAN:

1. Trên **Node chính (Node 1)**, sinh token tham gia cụm:
   ```bash
   microk8s add-node
   ```
2. Sao chép lệnh `microk8s join ...` được in ra và chạy trên **Node 2** (chỉ thêm cờ `--worker` nếu muốn Node 2 chỉ làm Worker Node):
   ```bash
   microk8s join 192.168.1.10:25000/<token> --worker
   ```
3. Quay lại Node 1 kiểm tra danh sách Node:
   ```bash
   kubectl get nodes
   ```

---

## Mẹo tiết kiệm RAM khi không học

```bash
microk8s stop     # Tạm dừng cụm khi nghỉ
microk8s start    # Khởi động lại (giữ nguyên toàn bộ Pod, Deployment, PVC đã tạo)
```

Bây giờ cụm đã sẵn sàng! Chuyển sang **Bài Thực hành 1** để tự tay kiểm chứng tính phù du của Pod, Deployment tự hồi sinh và CoreDNS.
