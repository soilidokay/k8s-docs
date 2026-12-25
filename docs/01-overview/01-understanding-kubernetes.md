# Đọc vị Kubernetes là ai?

> **Thông điệp cốt lõi cần nhớ ngay từ trang đầu tiên:**
> Kubernetes **không** trực tiếp quản lý từng Container rời rạc.
> **Pod mới là đơn vị nhỏ nhất (atomic unit)** của Kubernetes — và **Pod mang tính phù du (ephemeral)**.
> Mọi thành phần khác như `Deployment`, `Service`, `Ingress`, `PVC`, `NetworkPolicy`... đều là các tầng concept được xây dựng **dựa trên và phục vụ cho Pod**.

---

## Kubernetes thực chất là ai?

Nếu Docker giải quyết bài toán *"đóng gói ứng dụng thành container để chạy giống nhau ở mọi máy"*, thì **Kubernetes (K8s)** giải quyết bài toán *"vận hành hàng chục, hàng trăm, hàng nghìn container đó trên nhiều máy chủ mà không sập, không mất kết nối và tự sửa lỗi"*.

Hãy hình dung Kubernetes giống như **một người nhạc trưởng (Orchestrator)**:
- Bạn không tự tay đăng nhập từng server để chạy `docker run` hay khởi động lại container khi nó chết.
- Thay vào đó, bạn đưa cho Kubernetes một **bản thiết kế mong muốn (YAML)** — ví dụ: *"Tôi muốn lúc nào cũng có 3 bản sao web API đang chạy"*.
- Kubernetes tự chọn máy chủ phù hợp để đặt ứng dụng, cấp mạng nội bộ, kiểm tra sức khỏe và **tự thay thế khi có sự cố**.

---

## Nguyên lý số 1: Pod là đơn vị nhỏ nhất của Kubernetes

Trong Kubernetes, đơn vị nhỏ nhất bạn có thể tạo, lập lịch (schedule), cấp IP và quản lý **không phải Container**, mà là **Pod**.

```text
+--------------------------------------------------+
|                       Pod                        |
|  IP riêng: 10.244.1.15                           |
|  +--------------------+  +--------------------+  |
|  |  Container chính   |  |  Container phụ     |  |
|  |  (App API :8080)   |  |  (Log Agent)       |  |
|  +--------------------+  +--------------------+  |
|         Dùng chung Network & Volume (Ổ đĩa)      |
+--------------------------------------------------+
```

- Đa số trường hợp: **1 Pod = 1 Container**.
- Trường hợp nâng cao: 1 Pod chứa 2–3 container phải gắn bó chặt chẽ (mô hình *Sidecar*), dùng chung `localhost` và thư mục lưu trữ.

---

## Nguyên lý số 2: Pod là phù du (Ephemeral)

Đây là tư duy quan trọng nhất để **không bị sốc** khi chuyển từ server truyền thống sang Kubernetes:

1. **Pod có thể chết bất kỳ lúc nào**: do lỗi app, tràn RAM (`OOMKilled`), nâng cấp Node, hoặc triển khai phiên bản mới.
2. **Pod KHÔNG được "chữa bệnh" tại chỗ để sống mãi**: Khi Pod hỏng, K8s **xóa bỏ** nó và tạo ra một **Pod hoàn toàn mới**.
3. **Mỗi lần tạo lại, Pod đổi Tên và đổi IP**:
   - Trước sự cố: `api-pod-7f8d9` có IP `10.244.1.15`.
   - Sau sự cố: `api-pod-9k2x1` có IP `10.244.2.48`.
4. **Dữ liệu ghi bên trong filesystem của Pod sẽ mất sạch** khi Pod bị xóa.

Từ tính chất phù du đó, hãy tự suy luận xem **tại sao Kubernetes cần đẻ ra hàng loạt thành phần khác**:

| Vấn đề sinh ra do Pod phù du | Thành phần K8s giải quyết |
| --- | --- |
| Pod chết thì ai tạo lại Pod mới? Muốn chạy 3 bản sao thì sao? | **`Deployment` / `ReplicaSet`** |
| Pod đổi IP liên tục thì client gọi vào đâu? | **`Service`** (cấp IP & DNS cố định) |
| Pod chết thì dữ liệu ghi bên trong bị mất? | **`PV` / `PVC` / `StorageClass`** |
| Muốn đổi cấu hình mà không build lại Docker image? | **`ConfigMap` / `Secret`** |
| Muốn mở HTTP/HTTPS theo domain từ ngoài Internet vào? | **`Ingress`** |
| Muốn kiểm soát Pod nào được phép nói chuyện với Pod nào? | **`NetworkPolicy`** |

> Khi hiểu **Pod là trung tâm & mang tính phù du**, bạn sẽ thấy mọi tài nguyên trong Kubernetes liên kết với nhau cực kỳ logic, không còn là danh sách từ khóa rời rạc cần học vẹt.

---

## Nguyên lý số 3: Vòng lặp Reconciliation (Desired State vs Actual State)

Song hành với tư duy *"Pod là phù du"*, đây là linh hồn thứ hai giúp Kubernetes tự vận hành:

- **Desired State (Trạng thái mong muốn)**: Thứ bạn khai báo trong file YAML (ví dụ: `replicas: 3`).
- **Actual State (Trạng thái thực tế)**: Thứ đang thực sự diễn ra trong cụm (ví dụ: Node bị lỗi nên chỉ còn 2 Pod đang sống).
- **Reconciliation Loop (Vòng lặp đối chiếu)**: Các Controller của Kubernetes chạy liên tục 24/7 theo chu trình:

```text
  [1. Quan sát Actual State] ---> [2. So sánh với Desired State]
              ^                                  |
              |                          Có sự sai lệch?
              |                                  v
  [4. Cụm trở về ổn định] <---- [3. Tự thực hiện hành động sửa]
                                  (Tạo thêm Pod, xóa Pod dư...)
```

Chính vì cơ chế này, khi làm việc với K8s bạn luôn ưu tiên **Declarative (Khai báo kết quả mong muốn qua YAML + `kubectl apply`)** thay vì thao tác thủ công từng bước.

---

## Tóm tắt cần khắc sâu trước khi qua Bài 2

1. **Pod** là đơn vị nhỏ nhất có thể lập lịch trong K8s.
2. **Pod là phù du** — tên, IP và ổ đĩa cục bộ đều tạm thời.
3. Mọi resource khác (`Deployment`, `Service`, `PVC`, `NetworkPolicy`...) đều là lớp trừu tượng **xây dựng xoay quanh Pod**.
4. Kubernetes tự động hóa mọi thứ bằng **Reconciliation Loop** (kéo trạng thái thực tế về khớp trạng thái mong muốn).
