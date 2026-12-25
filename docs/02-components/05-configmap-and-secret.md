# ConfigMap & Secret

> **TL;DR — Đọc vị trong 30 giây:**
> Cả hai giúp **tách rời cấu hình khỏi Docker Image** để dùng chung 1 image cho `dev`, `staging`, `prod`.
> - **`ConfigMap`**: dữ liệu thường (URL API, feature flag, file config).
> - **`Secret`**: dữ liệu nhạy cảm (password DB, token, SSL cert).

---

## Nó làm được gì?

Thay vì hardcode biến môi trường hay mật khẩu vào source code rồi phải build lại image mỗi lần đổi thông số, bạn gắn `ConfigMap`/`Secret` vào Pod theo 2 cách chính:
1. **Biến môi trường (`env` / `envFrom`)**
2. **Gắn thành file cấu hình trong Volume (`volumeMounts`)** — vd: `/etc/nginx/conf.d/default.conf`.

---

## Cấu trúc file YAML chuẩn & Giải thích từng trường

### 1. ConfigMap

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  APP_ENV: "production"
  API_BASE_URL: "https://api.example.com"
  app.properties: |
    log.level=info
    timeout.ms=5000
```

### 2. Secret

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: app-secret
type: Opaque
stringData:
  DB_USER: "appuser"
  DB_PASSWORD: "SuperSecretPassword!"
# Hoặc dùng `data:` với giá trị đã mã hóa Base64:
# data:
#   DB_USER: YXBwdXNlcg==
```

> **Cảnh báo bảo mật cực quan trọng:**
> **Base64 KHÔNG PHẢI mã hóa bảo mật (encryption)!** Bất kỳ ai đọc được `Secret` đều giải mã lại được trong 1 giây bằng `base64 -d`. Hãy luôn bật **RBAC chặt chẽ** và mã hóa `etcd` ở tầng lưu trữ (Encryption at Rest), hoặc dùng **External Secrets / Sealed Secrets / Vault** trong môi trường doanh nghiệp.

### 3. Cách nạp vào Pod / Deployment

```yaml
spec:
  containers:
    - name: api
      image: my-api:1.0
      envFrom:
        - configMapRef:
            name: app-config          # Nạp toàn bộ key thành ENV
      env:
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef:
              name: app-secret        # Nạp 1 key cụ thể từ Secret
              key: DB_PASSWORD
      volumeMounts:
        - name: config-vol
          mountPath: /etc/app
          readOnly: true
  volumes:
    - name: config-vol
      configMap:
        name: app-config
        items:
          - key: app.properties
            path: app.properties
```

| Trường cấu hình | Giải thích ngắn gọn |
| --- | --- |
| `data` | Cặp key-value lưu chuỗi thường (với ConfigMap) hoặc Base64 (với Secret). |
| `stringData` | Chỉ có ở Secret: cho phép viết plain text, K8s tự encode Base64 khi apply. |
| `type` | `Opaque` (mặc định), `kubernetes.io/tls` (chứng chỉ SSL), `kubernetes.io/dockerconfigjson` (pull image từ private registry). |
| `envFrom` | Đổ toàn bộ key của ConfigMap/Secret vào biến môi trường của container. |
| `volumeMounts` | Gắn key thành file thực tế trong filesystem container. |

---

## Lệnh `kubectl` thông dụng & Lưu ý

```bash
kubectl create configmap app-config --from-literal=APP_ENV=staging
kubectl create secret generic app-secret --from-literal=DB_PASSWORD=123456
kubectl get cm,secret
kubectl get secret app-secret -o jsonpath='{.data.DB_PASSWORD}' | base64 -d
```

- **Lưu ý thực tế:** Khi sửa `ConfigMap`/`Secret`, giá trị được nạp qua **`env` sẽ KHÔNG tự cập nhật** trong container đang chạy — cần chạy `kubectl rollout restart deployment/<ten>`. Còn file gắn qua **`volumeMounts`** (không dùng `subPath`) sẽ tự đồng bộ sau khoảng 1 phút.
