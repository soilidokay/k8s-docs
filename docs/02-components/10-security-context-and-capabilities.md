# SecurityContext & Linux Capabilities

> **TL;DR — Đọc vị trong 30 giây:**
> Thay vì bật `privileged: true` (trao gần như **toàn quyền root của Host Node** cho container — cực kỳ nguy hiểm), **`securityContext.capabilities`** cho phép bạn **tước sạch quyền thừa (`drop: ["ALL"]`)** và **chỉ xin đúng quyền nhân Linux tối thiểu (`add: [...]`)** mà ứng dụng thực sự cần.

---

## Phân biệt rõ: `RBAC` vs `SecurityContext & Capabilities`

Đây là cặp khái niệm người mới học Kubernetes rất dễ nhầm:

| Tiêu chí | **`RBAC`** (`Role`, `ServiceAccount`) | **`SecurityContext` & `Capabilities`** |
| --- | --- | --- |
| **Cấp quyền ở đâu?** | Ở tầng **Kubernetes API Server** | Ở tầng **Linux Kernel** bên trong Container/Pod |
| **Trả lời câu hỏi gì?** | *"Pod này có được phép `get/delete` các Pod khác hay đọc `Secret` qua API không?"* | *"Process trong container có được chạy bằng user `root`, bind port `80`, hay chỉnh `iptables` không?"* |
| **Nếu cấu hình ẩu?** | Lộ Secret, bị xóa tài nguyên cụm qua API | Nguy cơ **Container Escape** (chiếm quyền cả Worker Node) |

---

## Nó làm được gì?

Linux chia nhỏ quyền lực của `root` thành hàng chục quyền độc lập gọi là **Linux Capabilities**. Thay vì "tất cả hoặc không có gì", **`securityContext`** giúp bạn:

- Ép container chạy bằng user thường (`runAsNonRoot: true`, `runAsUser: 1000`).
- Tự động phân quyền sở hữu Volume gắn vào (`fsGroup: 2000`).
- Khóa hệ thống file gốc ở chế độ chỉ đọc (`readOnlyRootFilesystem: true`) để chống bị ghi mã độc.
- Chặn tiến trình con leo thang đặc quyền (`allowPrivilegeEscalation: false`).
- **Tước toàn bộ Linux Capabilities mặc định (`drop: ["ALL"]`)** và **chỉ cấp lại đúng capability cần thiết (`add: [...]`)**.

---

## Cấu trúc file YAML chuẩn & Giải thích từng trường

Có 2 cấp khai báo: **Pod-level** (`spec.securityContext`) áp dụng chung cho mọi container trong Pod, và **Container-level** (`spec.containers[].securityContext`) ghi đè riêng từng container (**`capabilities` chỉ đặt được ở Container-level**).

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: secure-web-pod
spec:
  securityContext:                    # Cấp Pod (áp dụng chung)
    runAsNonRoot: true
    runAsUser: 1000
    runAsGroup: 1000
    fsGroup: 2000
  containers:
    - name: web
      image: nginxinc/nginx-unprivileged:1.27-alpine
      ports:
        - containerPort: 80
      securityContext:                # Cấp Container (chi tiết & capabilities)
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        privileged: false
        capabilities:
          drop:
            - ALL                     # Tước sạch mọi quyền mặc định
          add:
            - NET_BIND_SERVICE        # Chỉ xin đúng quyền bind port < 1024
```

| Trường cấu hình | Cấp đặt | Giải thích ngắn gọn |
| --- | --- | --- |
| `runAsNonRoot` | Pod / Container | Nếu `true`, kubelet từ chối chạy image dùng user `root` (UID 0). |
| `runAsUser` / `runAsGroup` | Pod / Container | Chỉ định UID / GID chạy process chính trong container. |
| `fsGroup` | Pod | Đổi nhóm sở hữu các Volume (vd: PVC, emptyDir) gắn vào Pod để user thường ghi được dữ liệu. |
| `allowPrivilegeEscalation` | Container | `false` ngăn tiến trình con nhận thêm quyền cao hơn tiến trình cha (vd qua `setuid`). |
| `readOnlyRootFilesystem` | Container | Khóa root filesystem thành chỉ đọc (app muốn ghi file tạm cần gắn thêm `emptyDir` ở `/tmp`). |
| `privileged` | Container | **`true` = gần như root toàn máy Host**. Chỉ dùng cho hạ tầng cực kỳ đặc thù (vd: agent CNI/storage). |
| `capabilities.drop` | Container | Danh sách quyền Linux cần **tước bỏ** (chuẩn bảo mật: luôn `["ALL"]`). |
| `capabilities.add` | Container | Danh sách quyền Linux tối thiểu cần **xin cấp lại** (bỏ tiền tố `CAP_`, vd viết `NET_ADMIN` thay vì `CAP_NET_ADMIN`). |

---

## Bảng các Linux Capabilities hay gặp trong Kubernetes

| Capability | Quyền làm gì? | Trường hợp sử dụng thực tế |
| --- | --- | --- |
| **`NET_BIND_SERVICE`** | Cho phép bind cổng `< 1024` (80, 443) | Nginx/Web server chạy user thường nhưng cần nghe port `80` hoặc `443` |
| **`NET_ADMIN`** | Cấu hình mạng, `iptables`, routing table | InitContainer của Service Mesh (Istio/Linkerd), VPN, WireGuard, CNI plugin |
| **`SYS_TIME`** | Thay đổi đồng hồ hệ thống | Container chạy NTP sync thời gian (hiếm dùng trên cloud) |
| **`SYS_PTRACE`** | Dùng `strace`, `gdb` theo dõi tiến trình khác | Pod debug tạm thời hoặc công cụ profiling |
| **`CHOWN`** / **`DAC_OVERRIDE`** | Đổi chủ sở hữu file / bỏ qua kiểm tra quyền đọc ghi file | Ứng dụng legacy cần sửa permission file khi khởi động |
| **`SYS_ADMIN`** *(Nguy hiểm!)* | Gần tương đương `privileged` (mount filesystem, namespace...) | **Tránh tối đa** trên production — thường chỉ xem xét khi bắt buộc |

> **Quy tắc vàng:** Trong manifest YAML của K8s, **luôn bỏ tiền tố `CAP_`** (dùng `NET_BIND_SERVICE`, **không** viết `CAP_NET_BIND_SERVICE`).

---

## Lệnh `kubectl` kiểm tra quyền `cap` thực tế bên trong Pod

```bash
# 1. Xem UID/GID mà container đang chạy
kubectl exec secure-web-pod -- id

# 2. Xem bitmask Capabilities thực tế của tiến trình PID 1
kubectl exec secure-web-pod -- grep Cap /proc/1/status

# 3. Giải mã bitmask sang tên dễ đọc (nếu image có cài libcap / capsh)
kubectl exec secure-web-pod -- capsh --print
```

- Nếu `CapEff` (Effective) là `0000000000000000`, tiến trình **không giữ bất kỳ capability đặc biệt nào**.
- Nếu chỉ thêm `NET_BIND_SERVICE`, bạn sẽ thấy bit mask tương ứng (`0000000000000400`).

> **Mẹo giảng dạy:** Khi cần **`NET_ADMIN`** để chỉnh `iptables` lúc khởi tạo Pod (mô hình Service Mesh), hãy đặt `NET_ADMIN` **chỉ trong `initContainers`**, còn container chính vẫn chạy `drop: ["ALL"]` không có `NET_ADMIN` để thu hẹp tối đa bề mặt tấn công!
