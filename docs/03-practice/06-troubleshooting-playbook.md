# Quy trình Troubleshooting 4 bước & Xử lý lỗi kinh điển

> Khi thực hành hoặc vận hành thực tế, Pod không lên `Running` là chuyện xảy ra hàng ngày. Đừng đoán mò — hãy luôn đi đúng **quy trình 4 bước chuẩn** sau để bắt trúng bệnh trong 60 giây.

---

## Quy trình bắt bệnh 4 bước chuẩn

```text
[1. kubectl get pods]  ---> Nhìn cột STATUS, READY, RESTARTS
          |
          v
[2. kubectl describe pod <name>] ---> Cuộn xuống đáy đọc mục `Events`
          |
          v
[3. kubectl logs <name> (--previous)] ---> Đọc lỗi bên trong ứng dụng
          |
          v
[4. kubectl exec -it <name> -- sh] ---> Kiểm tra file, ENV, DNS, curl mạng
```

```bash
kubectl get pods -A
kubectl describe pod <pod-name> -n <ns>
kubectl logs <pod-name> -n <ns> --previous    # Log của lần crash liền trước
kubectl exec -it <pod-name> -n <ns> -- sh
```

---

## Bảng giải mã 5 lỗi kinh điển nhất

| Trạng thái lỗi (`STATUS`) | Nguyên nhân phổ biến | Cách kiểm tra & khắc phục |
| --- | --- | --- |
| **`ImagePullBackOff`** / `ErrImagePull` | Gõ sai tên/tag image, image private thiếu `imagePullSecrets`, hoặc Node không có mạng | Chạy `describe pod` đọc dòng `Failed to pull image`. Sửa lại tag hoặc tạo secret `dockerconfigjson`. |
| **`CrashLoopBackOff`** | Container khởi động lên rồi thoát ngay (code lỗi, thiếu biến môi trường, sai command, lỗi kết nối DB) | Chạy `kubectl logs <pod> --previous` để xem stack trace thực sự. |
| **`Pending`** | `kube-scheduler` không tìm được Node đủ CPU/RAM, Node bị Taint, hoặc `PVC` chưa được Bound | Chạy `describe pod` đọc `FailedScheduling`. Kiểm tra `requests`, `describe node`, hoặc `get pvc`. |
| **`OOMKilled`** *(Exit 137)* | Container dùng RAM vượt quá `resources.limits.memory` | Tăng `limits.memory` hoặc tối ưu memory leak trong code ứng dụng. |
| **`CreateContainerConfigError`** | Container tham chiếu tới `ConfigMap` hoặc `Secret` (hoặc key bên trong) **chưa tồn tại** | Chạy `describe pod` xem thiếu tên/key nào và tạo bổ sung. |

---

## Checklist gỡ lỗi khi gọi `Service` / `Ingress` không vào được

1. **Pod đã `Ready` (vd `1/1`) chưa?** Nếu `0/1`, kiểm tra lại `readinessProbe`.
2. **`Endpoints` của Service có IP không?**
   ```bash
   kubectl get ep <service-name>
   ```
   Nếu `<none>` → sai `spec.selector` so với `labels` của Pod.
3. **Cổng `port` và `targetPort` có khớp port app thực sự lắng nghe không?**
   Test trực tiếp bỏ qua Service: `kubectl port-forward pod/<pod-name> 8080:<app-port>`.
4. **Có `NetworkPolicy` nào đang chặn chiều `Ingress`/`Egress` không?**
   ```bash
   kubectl get netpol -n <ns>
   ```
5. **Nếu lỗi ở `Ingress`**: kiểm tra `kubectl get ingressclass`, đúng tên `service.name` và `port.number` chưa, và xem log của Ingress Controller.

---

## Lệnh tổng hợp hữu ích khi điều tra sự cố toàn cụm

```bash
kubectl get events --sort-by=.lastTimestamp -A | tail -n 20
kubectl top nodes
kubectl top pods -A
```

> Bạn có thể tra cứu nhanh toàn bộ lệnh `kubectl` và `microk8s` thường dùng ở menu **`CLI Reference`** trên thanh điều hướng phía trên!
