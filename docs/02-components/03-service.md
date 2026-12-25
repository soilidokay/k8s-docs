# Service

> **TL;DR — Đọc vị trong 30 giây:**
> Vì **Pod phù du và đổi IP liên tục**, `Service` đứng phía trước để cấp cho nhóm Pod một **địa chỉ IP ảo cố định (`ClusterIP`)**, **tên miền DNS nội bộ** và **cân bằng tải (Load Balancing)** tự động tới các Pod đang Ready.

---

## Nó làm được gì?

- Che giấu sự thay đổi IP của các Pod phía sau bằng cơ chế `selector` + `Endpoints` (tự cập nhật danh sách IP Pod khỏe mạnh).
- Cho phép các service nội bộ gọi nhau bằng tên DNS ngắn gọn (do **CoreDNS** phân giải), ví dụ: `http://order-svc:8080`.
- Hỗ trợ 4 loại (`spec.type`) phù hợp từng nhu cầu kết nối:

| Loại Service (`type`) | Ai gọi được? | Khi nào dùng? |
| --- | --- | --- |
| **`ClusterIP`** *(mặc định)* | Chỉ nội bộ trong cụm K8s | API backend, database, microservice nói chuyện với nhau |
| **`NodePort`** | Từ ngoài cụm qua `<IP-Node>:<30000-32767>` | Lab, test nhanh không có Load Balancer |
| **`LoadBalancer`** | Từ Internet qua IP Public của Cloud LB | Production trên EKS/GKE/AKS hoặc MetalLB (bare-metal) |
| **Headless (`clusterIP: None`)** | Nội bộ, trả thẳng danh sách IP từng Pod | Dùng kèm **`StatefulSet`** (PostgreSQL, Kafka, Redis Cluster) |

---

## Cấu trúc file YAML chuẩn & Giải thích từng trường

```yaml
apiVersion: v1
kind: Service
metadata:
  name: web-svc
  namespace: default
spec:
  type: ClusterIP
  selector:
    app: web
  ports:
    - name: http
      protocol: TCP
      port: 80
      targetPort: 8080
      # nodePort: 30080   # Chỉ dùng khi type: NodePort (dải 30000-32767)
```

| Trường cấu hình | Giải thích ngắn gọn |
| --- | --- |
| `spec.type` | Kiểu phơi bày mạng: `ClusterIP`, `NodePort`, `LoadBalancer`. |
| `spec.selector` | Bộ lọc label để tìm các Pod nhận traffic. **Phải khớp chính xác với label của Pod.** |
| `ports[].port` | Cổng của **chính Service** mà client sẽ gọi vào (vd: `http://web-svc:80`). |
| `ports[].targetPort` | Cổng mà **Container bên trong Pod** thực sự đang lắng nghe (vd: `8080`). Có thể điền số hoặc tên port khai báo ở Pod. |
| `ports[].nodePort` | Cổng mở trên toàn bộ Worker Node (30000–32767) khi dùng `type: NodePort`. |
| `spec.clusterIP: None` | Biến Service thành **Headless Service** để CoreDNS trả thẳng A record của từng Pod. |

---

## Cách K8s nối Service tới Pod: Endpoints

Khi tạo Service có `selector`, K8s tự tạo một tài nguyên ẩn tên **`Endpoints`** chứa danh sách IP của các Pod **khớp label VÀ đã Ready**. Nếu gọi `Service` bị lỗi connection refused, việc đầu tiên cần kiểm tra là `Endpoints` có rỗng không!

```bash
kubectl get svc,ep web-svc
```

Nếu cột `ENDPOINTS` hiện `<none>`, gần như chắc chắn `spec.selector` của Service gõ sai so với `labels` của Pod, hoặc Pod chưa qua `readinessProbe`.

---

## Lệnh `kubectl` thông dụng

```bash
kubectl apply -f service.yaml
kubectl get svc -o wide
kubectl describe svc web-svc
kubectl port-forward svc/web-svc 8080:80   # Test trực tiếp trên máy cá nhân
```

> **Lưu ý:** Service chỉ làm việc ở **Layer 4 (TCP/UDP)**. Muốn định tuyến thông minh theo **domain (`api.shop.vn`), đường dẫn URL (`/v1`, `/admin`) và HTTPS/TLS**, hãy dùng **`Ingress`** ở bài tiếp theo.
