# Namespace & RBAC

> **TL;DR — Đọc vị trong 30 giây:**
> - **`Namespace`** chia một cụm K8s vật lý thành nhiều "phòng ảo" độc lập (`dev`, `staging`, `prod`, `team-a`).
> - **`RBAC`** (Role-Based Access Control) quyết định **Ai (`User` / `ServiceAccount`)** được phép **Làm gì (`verbs`: get, list, create, delete)** trên **Tài nguyên nào (`resources`: pods, deployments...)**.

---

## 1. Namespace

- Một cụm K8s mới luôn có sẵn:
  - `default`: nơi đặt tài nguyên nếu bạn không chỉ định `-n`.
  - `kube-system`: nơi chạy các thành phần hệ thống (CoreDNS, Calico, kube-proxy...).
  - `kube-public` & `kube-node-lease`: phục vụ nội bộ hệ thống.
- Tài nguyên **nằm trong Namespace** (`namespaced`): `Pod`, `Deployment`, `Service`, `ConfigMap`, `Secret`, `PVC`, `Ingress`, `NetworkPolicy`.
- Tài nguyên **toàn cụm** (`cluster-scoped`): `Node`, `Namespace`, `PersistentVolume`, `StorageClass`, `ClusterRole`.

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: team-payments
  labels:
    env: prod
```

---

## 2. Bộ 4 thành phần cốt lõi của RBAC

```text
[ServiceAccount / User]  <---nối bởi--->  [RoleBinding]  --->  [Role]
   (Chủ thể là ai?)                      (Gắn quyền)        (Được làm gì?)
```

- **`Role` / `RoleBinding`**: Cấp quyền **trong phạm vi 1 Namespace**.
- **`ClusterRole` / `ClusterRoleBinding`**: Cấp quyền **toàn cụm** (hoặc truy cập `Node`, `PV`...).
- **`ServiceAccount`**: Danh tính dành cho **Pod** khi Pod cần gọi vào Kubernetes API Server (vd: CI/CD agent, Prometheus, controller).

### Ví dụ thực tế: Cấp quyền CHỈ ĐỌC `Pod` & `Deployment` trong namespace `dev`

```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: readonly-bot
  namespace: dev
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: pod-viewer-role
  namespace: dev
rules:
  - apiGroups: [""]                 # "" đại diện cho core group (v1)
    resources: ["pods", "pods/log"]
    verbs: ["get", "list", "watch"]
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: bind-readonly-bot
  namespace: dev
subjects:
  - kind: ServiceAccount
    name: readonly-bot
    namespace: dev
roleRef:
  kind: Role
  name: pod-viewer-role
  apiGroup: rbac.authorization.k8s.io
```

| Trường cấu hình | Giải thích ngắn gọn |
| --- | --- |
| `rules[].apiGroups` | `""` cho nhóm `v1`, `"apps"` cho Deployment/StatefulSet, `"*"` là tất cả (hạn chế dùng). |
| `rules[].resources` | Danh sách loại tài nguyên (`pods`, `services`, `secrets`, `pods/log`...). |
| `rules[].verbs` | Hành động được phép: `get`, `list`, `watch`, `create`, `update`, `patch`, `delete`. |
| `subjects` | Ai nhận quyền (`User`, `Group`, hoặc `ServiceAccount`). |
| `roleRef` | Tham chiếu tới `Role` hoặc `ClusterRole` đã tạo. |

---

## Lệnh `kubectl` kiểm tra quyền nhanh

```bash
kubectl get ns
kubectl get sa,role,rolebinding -n dev

# Kiểm tra ngay một ServiceAccount có được phép xóa Pod không
kubectl auth can-i delete pods -n dev --as=system:serviceaccount:dev:readonly-bot
kubectl auth can-i get pods -n dev --as=system:serviceaccount:dev:readonly-bot
```
