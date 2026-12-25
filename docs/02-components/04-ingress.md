# Ingress

> **TL;DR — Đọc vị trong 30 giây:**
> `Ingress` là "bảng chỉ đường" **HTTP/HTTPS (Layer 7)** đứng trước nhiều `Service`. Thay vì mở hàng chục `NodePort` hay tốn nhiều `LoadBalancer` IP, bạn chỉ cần **1 Ingress Controller** duy nhất để định tuyến theo **Domain (`Host`)**, **Đường dẫn (`Path`)** và quản lý chứng chỉ **SSL/TLS**.

---

## Phân biệt rõ `Ingress` vs `Ingress Controller`

- **`Ingress`** (file YAML bạn viết): Chỉ là **bộ quy tắc định tuyến** (ví dụ: `/api` vào `api-svc`, `/` vào `web-svc`).
- **`Ingress Controller`** (như NGINX, Traefik, HAProxy): Là các Pod thực sự lắng nghe port 80/443, **đọc** tài nguyên `Ingress` rồi reverse-proxy request vào đúng `Service`.
- Tạo file YAML `Ingress` mà **chưa bật Ingress Controller** (như quên `microk8s enable ingress`) thì sẽ không có gì hoạt động.

```text
                       https://app.local
                              |
                              v
                 [Ingress Controller (NGINX)]
                    /                    \
         Host: app.local              Host: app.local
         Path: /                      Path: /api
                  /                        \
        [Service: web-svc]          [Service: api-svc]
```

---

## Cấu trúc file YAML chuẩn & Giải thích từng trường

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: app-ingress
  namespace: default
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
spec:
  ingressClassName: nginx
  tls:
    - hosts:
        - app.example.com
      secretName: app-tls-secret
  rules:
    - host: app.example.com
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: api-svc
                port:
                  number: 80
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web-svc
                port:
                  number: 80
```

| Trường cấu hình | Giải thích ngắn gọn |
| --- | --- |
| `apiVersion` | `networking.k8s.io/v1`. |
| `metadata.annotations` | Cấu hình mở rộng riêng cho từng Ingress Controller (rewrite URL, giới hạn upload body size, CORS...). |
| `spec.ingressClassName` | Chỉ định Ingress Controller nào sẽ xử lý file này (trên MicroK8s thường là `public` hoặc `nginx` tùy phiên bản — kiểm tra bằng `kubectl get ingressclass`). |
| `spec.tls` | Bật HTTPS bằng chứng chỉ SSL lưu trong `Secret` kiểu `kubernetes.io/tls` (có thể tự động cấp bằng `cert-manager`). |
| `spec.rules[].host` | Tên miền (domain) áp dụng quy tắc định tuyến. Nếu bỏ trống `host`, rule khớp mọi domain. |
| `paths[].pathType` | `Prefix` (khớp tiền tố đường dẫn), `Exact` (khớp chính xác tuyệt đối), hoặc `ImplementationSpecific`. |
| `paths[].backend.service` | Tên và cổng của `Service` đích bên trong cùng Namespace. |

---

## Lệnh `kubectl` thông dụng & Lưu ý

```bash
kubectl get ingressclass                # Xem tên ingressClassName có sẵn trên cụm
kubectl apply -f ingress.yaml
kubectl get ingress                     # Xem địa chỉ ADDRESS được cấp
kubectl describe ingress app-ingress    # Kiểm tra rules & backend service
```

- **Lưu ý thực tế:** Khi test local trên MicroK8s với domain giả (vd `app.local`), hãy thêm dòng `127.0.0.1 app.local` (hoặc IP VM) vào file `/etc/hosts` (Linux/macOS) hoặc `C:\Windows\System32\drivers\etc\hosts` (Windows), hoặc test nhanh bằng `curl -H "Host: app.local" http://<IP>`.
