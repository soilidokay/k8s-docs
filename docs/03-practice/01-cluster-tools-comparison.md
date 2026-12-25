# So sánh các công cụ hỗ trợ dựng cụm Kubernetes

> Trước khi dựng cụm thực tế, cần chọn công cụ phù hợp với **mục tiêu** (học tập, chạy CI/CD, self-hosted server nội bộ hay production lớn trên Cloud). Không có công cụ "tốt nhất cho mọi thứ" — chỉ có công cụ **phù hợp nhất với bối cảnh**.

---

## Bảng so sánh toàn cảnh

| Công cụ | Mục đích chính | Độ khó cài đặt | Tài nguyên RAM tối thiểu | Multi-node | Điểm nổi bật |
| --- | --- | --- | --- | --- | --- |
| **`MicroK8s`** | Học tập, Lab, Edge & Server vừa/nhỏ | Rất dễ (`snap`) | ~2–4 GB | Có (rất gọn) | Bộ add-on bật/tắt 1 lệnh (`dns`, `ingress`, `storage`), có sẵn Calico hỗ trợ `NetworkPolicy`. |
| **`k3s`** | Edge, IoT, Lab, Production gọn nhẹ | Rất dễ (1 binary) | ~1–2 GB | Có | Siêu nhẹ, loại bỏ driver thừa, thay `etcd` mặc định bằng SQLite (hoặc embedded etcd). |
| **`kubeadm`** | Tự dựng cụm chuẩn (Bare-metal / VM) | Trung bình–Khó | ~2 GB / node | Có (chuẩn gốc) | Chuẩn thi **CKA**, kiểm soát 100% thành phần, nhưng phải tự cài CNI/Ingress/Storage. |
| **`Minikube`** | Học cá nhân trên Laptop | Dễ | ~2–4 GB | Có (cơ bản) | Đa driver (Docker, VirtualBox, Hyper-V), cô lập tốt trên Windows/macOS. |
| **`Kind`** | Test nhanh & CI/CD pipeline | Rất dễ | ~1–2 GB | Có (trong Docker) | Chạy toàn bộ K8s Node dưới dạng Docker container — tạo/xóa cụm trong 30 giây. |
| **Managed K8s** (`EKS`, `GKE`, `AKS`) | Production doanh nghiệp trên Cloud | Trung bình (Terraform) | Trả phí cloud | Có (tự động) | Cloud provider quản lý giúp Control Plane, HA, backup `etcd`, tích hợp sẵn LB & Disk. |

---

## Nên chọn công cụ nào cho từng nhu cầu?

- **Giảng dạy & thực hành nghiêm túc các concept cốt lõi (`Pod`, `Service`, `Ingress`, `PVC`, `NetworkPolicy`, multi-node)**:
  → **`MicroK8s`** (lựa chọn chính trong giáo trình này!). Bạn chỉ cần 1 máy Ubuntu/VM (hoặc WSL2) là đủ trải nghiệm đầy đủ cả Calico CNI, CoreDNS, Ingress, StorageClass và Metrics Server.
- **Tích hợp kiểm thử tự động trong GitHub Actions / GitLab CI**:
  → **`Kind`**.
- **Học bản chất Control Plane, luyện thi chứng chỉ CKA/CKS**:
  → **`kubeadm`**.
- **Triển khai server công ty nhỏ, homelab siêu nhẹ**:
  → **`k3s`** hoặc **`MicroK8s`**.
- **Hệ thống Production có SLA cao, đội ngũ nhỏ không muốn tự nuôi `etcd`**:
  → **`GKE` / `EKS` / `AKS`**.

---

## Kiến thức chuyển tiếp

Dù dựng cụm bằng công cụ nào ở bảng trên, **kiến thức Phần 1 & Phần 2 hoàn toàn dùng chung 100%**: cùng file YAML, cùng `kubectl`, cùng Pod, Deployment, Service, Ingress, PVC và NetworkPolicy.

Ở bài tiếp theo, chúng ta sẽ **cài đặt và cấu hình chi tiết cụm MicroK8s**.
