# Volume, PV, PVC & StorageClass

> **TL;DR — Đọc vị trong 30 giây:**
> Vì **Pod phù du**, dữ liệu ghi bên trong container sẽ **mất sạch** khi Pod bị xóa hoặc tạo lại. Hệ thống **`PV` (ổ đĩa thật)**, **`PVC` (phiếu xin ổ đĩa)** và **`StorageClass` (máy tự cấp ổ đĩa)** tách rời vòng đời dữ liệu khỏi vòng đời Pod.

---

## Hiểu nhanh mối quan hệ 3 lớp

```text
[Pod]  ---gắn vào--->  [PVC: "Tôi xin 5Gi ổ đĩa"]
                              |
                        (Bind 1 - 1)
                              v
                  [PV: Ổ đĩa thực 5Gi]  <---tự tạo bởi---  [StorageClass]
              (EBS, NFS, Longhorn, hostPath...)
```

- **`emptyDir` (Volume tạm)**: Chia sẻ file giữa các container *trong cùng 1 Pod*. Xóa Pod là mất dữ liệu.
- **`PersistentVolume (PV)`**: Tài nguyên ổ đĩa thực tế trong cụm (tồn tại độc lập với Pod).
- **`PersistentVolumeClaim (PVC)`**: Yêu cầu dung lượng và chế độ truy cập do ứng dụng khai báo.
- **`StorageClass (SC)`**: Khuôn mẫu **Dynamic Provisioning** — khi bạn tạo PVC mới, K8s tự động gọi provisioner tạo luôn PV mà admin không cần tạo tay từng ổ.

---

## Cấu trúc file YAML chuẩn & Giải thích từng trường

### 1. PersistentVolumeClaim (PVC) — thứ bạn viết nhiều nhất

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: postgres-data-pvc
spec:
  storageClassName: microk8s-hostpath
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 5Gi
```

### 2. PersistentVolume (PV) — khi cấp phát thủ công (Static Provisioning)

```yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: manual-pv-01
spec:
  capacity:
    storage: 5Gi
  accessModes:
    - ReadWriteOnce
  persistentVolumeReclaimPolicy: Retain
  storageClassName: manual
  hostPath:
    path: /mnt/data
```

### 3. Gắn PVC vào Pod / Deployment

```yaml
spec:
  containers:
    - name: postgres
      image: postgres:16-alpine
      volumeMounts:
        - name: db-storage
          mountPath: /var/lib/postgresql/data
  volumes:
    - name: db-storage
      persistentVolumeClaim:
        claimName: postgres-data-pvc
```

| Trường cấu hình | Giải thích ngắn gọn |
| --- | --- |
| `storageClassName` | Tên StorageClass dùng để cấp phát (trên MicroK8s sau khi bật `hostpath-storage` là `microk8s-hostpath`). |
| `accessModes` | `ReadWriteOnce (RWO)`: 1 Node đọc/ghi. `ReadOnlyMany (ROX)`: nhiều Node chỉ đọc. `ReadWriteMany (RWX)`: nhiều Node cùng đọc/ghi (cần NFS/CephFS/EFS). |
| `resources.requests.storage` | Dung lượng tối thiểu yêu cầu (vd `1Gi`, `5Gi`, `100Gi`). |
| `persistentVolumeReclaimPolicy` | Hành vi khi xóa PVC: `Retain` (giữ dữ liệu an toàn) hoặc `Delete` (xóa luôn ổ đĩa thật). |

---

## Lệnh `kubectl` thông dụng & Lưu ý

```bash
kubectl get sc                        # Xem danh sách StorageClass có sẵn
kubectl get pv,pvc                    # Xem trạng thái Bound hay Pending
kubectl describe pvc postgres-data-pvc
```

- **Lưu ý thực tế:**
  - Nếu PVC kẹt ở trạng thái **`Pending`**, thường do chưa bật addon `hostpath-storage` (hoặc sai `storageClassName`).
  - Với ứng dụng đa bản sao (nhiều Pod), nếu dùng `RWO` chung 1 PVC thì các Pod khác Node không thể mount cùng lúc — hãy dùng **`StatefulSet` + `volumeClaimTemplates`** để mỗi Pod có 1 PVC riêng.
