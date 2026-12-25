# NetworkPolicy

> **TL;DR — Đọc vị trong 30 giây:**
> Mặc định trong Kubernetes, **mọi Pod đều gọi được cho mọi Pod khác** (flat network). **`NetworkPolicy`** hoạt động như **Firewall ở tầng Pod**: kiểm soát lưu lượng đi vào (**Ingress**) và đi ra (**Egress**) dựa trên `labels`, `Namespace` và dải IP.

---

## Nó làm được gì?

- Áp dụng nguyên tắc **Zero Trust / Least Privilege**: ví dụ Pod `frontend` chỉ được gọi `backend`, **không** được gọi thẳng `database`.
- Cô lập hoàn toàn các Namespace (`dev` không được chạm sang `prod`).
- Kiểm soát lưu lượng đi ra ngoài Internet (vd: chặn Pod gọi ra ngoài trừ CoreDNS port 53 và một API thanh toán cố định).

> **Điều kiện bắt buộc:** Cụm phải sử dụng **CNI Plugin hỗ trợ NetworkPolicy** (như **Calico** — mặc định trên MicroK8s, hoặc **Cilium**). Nếu dùng CNI cơ bản như Flannel, file YAML NetworkPolicy vẫn apply được nhưng **không có tác dụng chặn mạng**.

---

## Cấu trúc file YAML chuẩn & Giải thích từng trường

Ví dụ: **Chỉ cho phép Pod có nhãn `app: api` (cùng namespace) gọi vào Pod `app: postgres` ở cổng `5432`**.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-api-to-postgres
  namespace: default
spec:
  podSelector:
    matchLabels:
      app: postgres
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api
      ports:
        - protocol: TCP
          port: 5432
```

### Mẫu cực quan trọng: Default Deny All (Chặn toàn bộ mặc định)

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-ingress
  namespace: prod
spec:
  podSelector: {}          # Khớp TẤT CẢ Pod trong namespace prod
  policyTypes:
    - Ingress              # Không khai báo rule `ingress:` = từ chối toàn bộ
```

| Trường cấu hình | Giải thích ngắn gọn |
| --- | --- |
| `apiVersion` | `networking.k8s.io/v1`. |
| `spec.podSelector` | Chọn **Pod mục tiêu** mà Firewall này áp dụng lên. `{}` nghĩa là áp dụng cho mọi Pod trong Namespace đó. |
| `spec.policyTypes` | Chiều lưu lượng bị kiểm soát: `Ingress` (đi vào), `Egress` (đi ra), hoặc cả hai. |
| `ingress[].from` | Danh sách nguồn được phép gọi vào (`podSelector`, `namespaceSelector`, hoặc `ipBlock`). |
| `egress[].to` | Danh sách đích được phép gọi ra (đừng quên mở **UDP/TCP port 53** cho **CoreDNS** nếu bật `Egress`!). |
| `ports` | Giao thức (`TCP`/`UDP`) và cổng đích được phép. |

---

## Cạm bẫy kinh điển: `AND` vs `OR` trong `from`

```yaml
# ĐÂY LÀ "OR" (hai dấu gạch ngang `-` riêng biệt):
from:
  - namespaceSelector:
      matchLabels:
        env: prod
  - podSelector:
      matchLabels:
        app: api

# ĐÂY LÀ "AND" (nằm chung 1 phần tử list):
from:
  - namespaceSelector:
      matchLabels:
        env: prod
    podSelector:
      matchLabels:
        app: api
```

---

## Lệnh `kubectl` thông dụng

```bash
kubectl apply -f netpol.yaml
kubectl get netpol -A
kubectl describe netpol allow-api-to-postgres
```
