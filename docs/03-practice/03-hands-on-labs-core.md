# Thực hành 1: Pod phù du, Deployment, Service & CoreDNS

> **Mục tiêu bài Lab:** Tự tay nhìn thấy 4 sự thật cốt lõi của Kubernetes ngay trên MicroK8s:
> 1. Xóa Pod lẻ → mất vĩnh viễn.
> 2. Xóa Pod thuộc Deployment → Pod mới **tự hồi sinh với Tên & IP mới**.
> 3. **Service** giữ nguyên IP ảo cố định dù Pod phía sau đổi liên tục.
> 4. **CoreDNS** phân giải tên `Service` giữa các Pod.

---

## Lab 1.1: Tạo namespace thực hành riêng

```bash
kubectl create namespace k8s-lab
kubectl config set-context --current --namespace=k8s-lab
```

---

## Lab 1.2: Chứng minh Pod là phù du

Tạo một Pod lẻ (không có Deployment quản lý):

```bash
kubectl run solo-pod --image=nginx:1.27-alpine --port=80
kubectl get pod solo-pod -o wide
```

Ghi lại **IP** của `solo-pod`, sau đó xóa nó:

```bash
kubectl delete pod solo-pod
kubectl get pods
```

**Quan sát:** `solo-pod` biến mất vĩnh viễn — không có ai tạo lại nó cả!

---

## Lab 1.3: Deployment tự hồi sinh & Rolling Update

Tạo file `web-deploy.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-deploy
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: nginx
          image: nginx:1.27-alpine
          ports:
            - containerPort: 80
```

Áp dụng và quan sát 3 Pod:

```bash
kubectl apply -f web-deploy.yaml
kubectl get pods -o wide
```

Bây giờ hãy thử **giết 1 Pod bất kỳ** (thay `<pod-name>` bằng tên thực tế):

```bash
kubectl delete pod <pod-name>
kubectl get pods -o wide
```

**Quan sát:** Gần như ngay lập tức có một Pod mới với **tên khác** và **IP khác** được tạo ra để duy trì đủ `replicas: 3` (Reconciliation Loop!).

Thử scale lên 5 rồi về 2:

```bash
kubectl scale deployment web-deploy --replicas=5
kubectl get pods
kubectl scale deployment web-deploy --replicas=2
```

---

## Lab 1.4: Service & Kiểm chứng CoreDNS nội bộ

Tạo file `web-svc.yaml`:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: web-svc
spec:
  type: ClusterIP
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 80
```

Apply và kiểm tra `Endpoints`:

```bash
kubectl apply -f web-svc.yaml
kubectl get svc,ep web-svc
```

Chạy một Pod tạm để hỏi **CoreDNS** và gọi thử `http://web-svc`:

```bash
kubectl run curl-test --rm -it --image=curlimages/curl:8.10.1 -- sh
```

Bên trong shell của `curl-test`, chạy lần lượt:

```bash
nslookup web-svc
nslookup web-svc.k8s-lab.svc.cluster.local
curl -I http://web-svc
exit
```

**Kết quả kỳ vọng:**
- `nslookup` trả về đúng **ClusterIP** của `web-svc`.
- `curl -I http://web-svc` trả về `HTTP/1.1 200 OK`.
- Dù bạn xóa toàn bộ Pod của `web-deploy` (để K8s tạo lại bộ Pod với IP mới hoàn toàn), địa chỉ `http://web-svc` vẫn hoạt động bình thường!
