# Pod — Đơn vị nguyên tử & Phù du

> **TL;DR — Đọc vị trong 30 giây:**
> `Pod` là **đơn vị nhỏ nhất** mà Kubernetes tạo, cấp IP và lập lịch lên Node — bọc lấy 1 hoặc vài container dùng chung mạng (`localhost`) và ổ đĩa. Pod **mang tính phù du**: hỏng là xóa tạo lại, đổi IP, mất dữ liệu cục bộ.

---

## Nó làm được gì?

- Đóng gói **1 container chính** (90% trường hợp) hoặc **nhiều container phụ trợ (Sidecar)** cần chia sẻ `localhost` và volume.
- Đảm bảo kiểm soát tài nguyên CPU/RAM thông qua `requests` và `limits`.
- Tự báo cáo sức khỏe cho Kubernetes thông qua **Probes** (`startupProbe`, `readinessProbe`, `livenessProbe`).
- Chạy `initContainers` để thực hiện tác vụ chuẩn bị (như chờ DB sẵn sàng, tải cấu hình) **trước khi** container chính khởi động.

---

## Cấu trúc file YAML chuẩn & Giải thích từng trường

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: api-pod
  namespace: default
  labels:
    app: api
    version: v1
spec:
  restartPolicy: Always
  initContainers:
    - name: wait-for-db
      image: busybox:1.36
      command: ["sh", "-c", "until nslookup postgres-svc; do sleep 2; done"]
  containers:
    - name: api-server
      image: nginx:1.27-alpine
      imagePullPolicy: IfNotPresent
      ports:
        - name: http
          containerPort: 80
      resources:
        requests:
          cpu: "100m"
          memory: "128Mi"
        limits:
          cpu: "500m"
          memory: "256Mi"
      readinessProbe:
        httpGet:
          path: /
          port: 80
        initialDelaySeconds: 5
        periodSeconds: 10
      livenessProbe:
        httpGet:
          path: /
          port: 80
        initialDelaySeconds: 15
        periodSeconds: 20
```

| Trường cấu hình | Giải thích ngắn gọn |
| --- | --- |
| `spec.restartPolicy` | `Always` (mặc định), `OnFailure`, hoặc `Never` (thường dùng cho Job). |
| `spec.initContainers` | Chạy tuần tự đến khi hoàn tất (`exit 0`) rồi mới bật `containers` chính. |
| `spec.containers[].image` | Docker image và tag cụ thể (tránh dùng `:latest` trên production). |
| `spec.containers[].ports` | Khai báo port ứng dụng lắng nghe (mang tính tài liệu & để Service tham chiếu tên port). |
| `resources.requests` | Lượng tài nguyên tối thiểu K8s **giữ chỗ** để `kube-scheduler` chọn Node. |
| `resources.limits` | Trần tối đa container được phép dùng. |
| `readinessProbe` | Kiểm tra **sẵn sàng nhận traffic** chưa. Nếu fail → gỡ Pod khỏi Service (tạm ngừng gửi request), *không* restart Pod. |
| `livenessProbe` | Kiểm tra **còn sống** không. Nếu fail → K8s **restart container** để tự chữa lành. |

---

## Hiểu sâu `CPU throttling` vs `Memory OOMKilled`

- **`100m` CPU** = 0.1 vCPU (1000m = 1 core). Nếu container dùng vượt `limits.cpu`, K8s **không giết Pod**, nó chỉ bóp hiệu năng (**CPU throttling** — app chạy chậm lại).
- **`128Mi` Memory** = 128 Mebibyte. RAM không nén được: nếu container dùng vượt `limits.memory`, Linux kernel sẽ **giết ngay container** với trạng thái **`OOMKilled` (Exit Code 137)**.

> **Gợi ý:** Có thể thêm `startupProbe` cho các ứng dụng khởi động chậm (như Java Spring Boot) để tránh bị `livenessProbe` giết nhầm khi đang boot.

---

## Lệnh `kubectl` thông dụng & Lưu ý

```bash
kubectl apply -f pod.yaml                  # Tạo hoặc cập nhật Pod
kubectl get pods -o wide                   # Xem trạng thái, IP, Node đang chạy
kubectl describe pod api-pod               # Đọc chi tiết & mục Events
kubectl logs -f api-pod                    # Xem log theo thời gian thực
kubectl exec -it api-pod -- sh             # Vào shell bên trong container
kubectl delete pod api-pod                 # Xóa Pod
```

- **Lưu ý thực tế:** Trên production hầu như **không bao giờ** chạy Pod lẻ. Hãy bọc nó trong **`Deployment`**, **`StatefulSet`** hoặc **`Job`** để K8s tự hồi sinh khi Node lỗi hoặc Pod chết.
