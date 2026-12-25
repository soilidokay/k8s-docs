# Thực hành 2: ConfigMap, Secret, PVC, Ingress & NetworkPolicy

> **Mục tiêu bài Lab:** Hoàn thiện 4 mảnh ghép còn lại trong `namespace: k8s-lab`:
> 1. Tiêm cấu hình động bằng `ConfigMap` & `Secret`.
> 2. Chứng minh dữ liệu trong `PVC` **sống sót** sau khi xóa Pod.
> 3. Expose ứng dụng ra ngoài qua `Ingress`.
> 4. Chặn và mở kết nối giữa các Pod bằng `NetworkPolicy` (Calico).

---

## Lab 2.1: ConfigMap & Secret

```bash
kubectl create configmap lab-cfg --from-literal=GREETING="Xin chao Kubernetes"
kubectl create secret generic lab-sec --from-literal=API_TOKEN="demo-token-2026"
```

Chạy Pod đọc thử biến môi trường từ 2 resource trên:

```yaml
# env-pod.yaml
apiVersion: v1
kind: Pod
metadata:
  name: env-demo
spec:
  containers:
    - name: app
      image: busybox:1.36
      command: ["sh", "-c", "echo $GREETING && echo $API_TOKEN && sleep 3600"]
      envFrom:
        - configMapRef:
            name: lab-cfg
      env:
        - name: API_TOKEN
          valueFrom:
            secretKeyRef:
              name: lab-sec
              key: API_TOKEN
```

```bash
kubectl apply -f env-pod.yaml
kubectl logs env-demo
```

---

## Lab 2.2: PVC giữ dữ liệu bền vững khi Pod chết

Tạo `pvc-demo.yaml`:

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: lab-pvc
spec:
  storageClassName: microk8s-hostpath
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: v1
kind: Pod
metadata:
  name: writer-pod
spec:
  containers:
    - name: busybox
      image: busybox:1.36
      command: ["sh", "-c", "sleep 3600"]
      volumeMounts:
        - name: data
          mountPath: /data
  volumes:
    - name: data
      persistentVolumeClaim:
        claimName: lab-pvc
```

Thực hiện bài test **sống còn**:

```bash
kubectl apply -f pvc-demo.yaml
kubectl get pvc lab-pvc   # Chờ STATUS: Bound (hoặc đợi Pod writer-pod Running)
kubectl exec writer-pod -- sh -c "echo 'Du lieu ben vung!' > /data/hello.txt"

# Xóa Pod!
kubectl delete pod writer-pod

# Tạo lại Pod mới gắn đúng PVC cũ
kubectl apply -f pvc-demo.yaml
kubectl exec writer-pod -- cat /data/hello.txt
```

**Kết quả:** Bạn vẫn đọc được dòng `Du lieu ben vung!` dù Pod cũ đã bị xóa hoàn toàn.

---

## Lab 2.3: Expose `web-svc` qua Ingress

Kiểm tra tên `ingressClassName` trên MicroK8s:

```bash
kubectl get ingressclass
```

Tạo `web-ingress.yaml` (thay `public` nếu máy bạn hiển thị tên khác như `nginx`):

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web-ingress
spec:
  ingressClassName: public
  rules:
    - host: k8s.local
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web-svc
                port:
                  number: 80
```

```bash
kubectl apply -f web-ingress.yaml
curl -I -H "Host: k8s.local" http://127.0.0.1
```

**Kết quả:** Trả về `HTTP/1.1 200 OK` qua NGINX Ingress Controller!

---

## Lab 2.4: Chặn kết nối bằng NetworkPolicy

1. Áp dụng policy **chặn toàn bộ** traffic đi vào Pod có nhãn `app: web`:

```yaml
# deny-web.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-web-ingress
spec:
  podSelector:
    matchLabels:
      app: web
  policyTypes:
    - Ingress
```

```bash
kubectl apply -f deny-web.yaml
kubectl run test-blocked --rm -it --image=curlimages/curl:8.10.1 -- \
  curl --max-time 3 http://web-svc
```

**Quan sát:** Request bị **timeout** vì Calico đã chặn.

2. Gắn thêm rule cho phép chỉ Pod có nhãn `access: allowed`:

```yaml
# allow-labeled.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-labeled-to-web
spec:
  podSelector:
    matchLabels:
      app: web
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              access: allowed
      ports:
        - protocol: TCP
          port: 80
```

```bash
kubectl apply -f allow-labeled.yaml
kubectl run test-ok --rm -it --labels="access=allowed" --image=curlimages/curl:8.10.1 -- \
  curl -I --max-time 3 http://web-svc
```

**Kết quả:** Pod có nhãn `access=allowed` nhận `200 OK`, trong khi Pod không nhãn vẫn bị chặn!

Dọn dẹp sau bài Lab (nếu muốn):

```bash
kubectl delete namespace k8s-lab
```
