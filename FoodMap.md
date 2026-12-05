# Tài Liệu Cấu Trúc Thực Thể & Mối Quan Hệ Cơ Sở Dữ Liệu

## 1. User Management (Quản lý người dùng)

### Users
- id
- fullName
- email
- passwordHash
- phone
- avatarUrl
- gender
- status
- createdAt
- updatedAt

### Roles
- id
- name
- description

### UserRoles
- id
- userId
- roleId

### Addresses
- id
- userId
- recipientName
- phone
- addressDetail
- ward
- district
- city
- country
- isDefault
- createdAt
- updatedAt

### Enums
- **Gender:** MALE, FEMALE, OTHER
- **UserStatus:** PENDING_VERIFICATION, ACTIVE, INACTIVE, BLOCKED

### Giải thích mối quan hệ (User Management)
- **Users — Roles (Nhiều - Nhiều / N:N):** Một người dùng có thể đảm nhận nhiều vai trò khác nhau (như khách hàng, chủ quán, tài xế, quản trị viên) và một vai trò áp dụng cho nhiều người dùng. Bảng trung gian `UserRoles` tách quan hệ này thành hai quan hệ `1:N` thông qua `userId` và `roleId`.
- **Users — Addresses (Một - Nhiều / 1:N):** Một người dùng có thể lưu nhiều địa chỉ giao hàng khác nhau (nhà riêng, công ty...). Mỗi bản ghi trong `Addresses` thuộc về duy nhất một người dùng qua `userId`.

---

## 2. Restaurant Management (Quản lý nhà hàng)

### Restaurants
- id
- ownerId
- name
- slug
- description
- phone
- email
- restaurantTypeId
- status
- acceptingOrders
- minimumOrderAmount
- estimatedPreparationTime
- createdAt
- updatedAt

### RestaurantTypes
- id
- name
- description

### RestaurantAddresses
- id
- restaurantId
- streetAddress
- ward
- district
- city
- country
- postalCode

### RestaurantLocations
- id
- restaurantId
- longitude
- latitude

### RestaurantImages
- id
- restaurantId
- imageUrl
- objectKey
- altText
- isPrimary
- displayOrder

### Enums
- **RestaurantStatus:** DRAFT, PENDING_APPROVAL, ACTIVE, REJECTED, SUSPENDED, CLOSED

### Giải thích mối quan hệ (Restaurant Management)
- **Users — Restaurants (Một - Nhiều / 1:N):** Một chủ quán (`Users`) có thể sở hữu và quản lý một hoặc nhiều cửa hàng (`Restaurants`) thông qua khóa ngoại `ownerId`.
- **RestaurantTypes — Restaurants (Một - Nhiều / 1:N):** Một loại hình kinh doanh (trà sữa, cơm văn phòng, đồ ăn nhanh...) phân loại cho nhiều nhà hàng qua `restaurantTypeId`.
- **Restaurants — RestaurantAddresses (Một - Một / 1:1):** Mỗi nhà hàng có một địa chỉ vật lý cố định tương ứng qua `restaurantId`.
- **Restaurants — RestaurantLocations (Một - Một / 1:1):** Mỗi nhà hàng gắn với một cặp tọa độ địa lý (kinh độ, vĩ độ) để tính khoảng cách giao hàng qua `restaurantId`.
- **Restaurants — RestaurantImages (Một - Nhiều / 1:N):** Một nhà hàng có thể tải lên nhiều hình ảnh không gian hoặc ảnh bìa, liên kết qua `restaurantId`.

---

## 3. Food Management (Quản lý món ăn)

### FoodCategories
- id
- name
- description
- imageUrl
- status

### Foods
- id
- restaurantId
- categoryId
- name
- description
- price
- discountPrice
- status
- preparationTime
- createdAt
- updatedAt

### FoodImages
- id
- foodId
- imageUrl
- objectKey
- isPrimary
- displayOrder

### FoodVariants
- id
- foodId
- name
- additionalPrice

### FoodOptions
- id
- foodId
- name
- isRequired
- minSelection
- maxSelection

### FoodOptionItems
- id
- optionId
- name
- additionalPrice

### Enums
- **FoodStatus:** AVAILABLE, UNAVAILABLE, HIDDEN

### Giải thích mối quan hệ (Food Management)
- **Restaurants — Foods (Một - Nhiều / 1:N):** Mỗi nhà hàng có thực đơn gồm nhiều món ăn, liên kết qua `restaurantId`.
- **FoodCategories — Foods (Một - Nhiều / 1:N):** Một danh mục món ăn chứa nhiều món ăn thuộc danh mục đó qua `categoryId`.
- **Foods — FoodImages (Một - Nhiều / 1:N):** Một món ăn có thể có nhiều hình ảnh minh họa qua `foodId`.
- **Foods — FoodVariants (Một - Nhiều / 1:N):** Một món ăn có nhiều biến thể kích cỡ hoặc phân loại cơ bản (ví dụ: Size S, M, L) làm thay đổi giá gốc qua `foodId`.
- **Foods — FoodOptions (Một - Nhiều / 1:N):** Một món ăn có nhiều nhóm tùy chọn đi kèm (ví dụ: Mức đường, Mức đá, Topping) qua `foodId`.
- **FoodOptions — FoodOptionItems (Một - Nhiều / 1:N):** Mỗi nhóm tùy chọn chứa nhiều lựa chọn chi tiết cụ thể (ví dụ: 50% đường, Trân châu trắng) qua `optionId`.

---

## 4. Cart Management (Quản lý giỏ hàng)

### Carts
- id
- userId
- restaurantId
- createdAt
- updatedAt

### CartItems
- id
- cartId
- foodId
- variantId
- quantity
- note

### CartItemOptions
- id
- cartItemId
- optionItemId

### Giải thích mối quan hệ (Cart Management)
- **Users — Carts (Một - Nhiều / 1:N) & Restaurants — Carts (Một - Nhiều / 1:N):** Mỗi giỏ hàng gắn với một người dùng (`userId`) và một nhà hàng cụ thể (`restaurantId`), giúp tách biệt giỏ hàng khi người dùng chọn món ở nhiều quán khác nhau.
- **Carts — CartItems (Một - Nhiều / 1:N):** Một giỏ hàng chứa nhiều dòng món ăn được thêm vào qua `cartId`.
- **Foods / FoodVariants — CartItems (Một - Nhiều / 1:N):** Mỗi dòng trong giỏ tham chiếu đến món ăn (`foodId`) và biến thể đã chọn (`variantId`, có thể rỗng nếu món không có biến thể).
- **CartItems — FoodOptionItems (Nhiều - Nhiều / N:N):** Một món trong giỏ có thể chọn kèm nhiều topping/tùy chọn và một tùy chọn xuất hiện ở nhiều giỏ hàng; bảng `CartItemOptions` lưu các cặp kết hợp này qua `cartItemId` và `optionItemId`.

---

## 5. Order Management (Quản lý đơn hàng)

### Orders
- id
- userId
- restaurantId
- addressId
- voucherId
- orderCode
- subtotal
- deliveryFee
- discountAmount
- totalAmount
- note
- status
- createdAt
- updatedAt

### OrderItems
- id
- orderId
- foodId
- foodName
- unitPrice
- quantity
- totalPrice
- note

### OrderItemOptions
- id
- orderItemId
- optionName
- optionItemName
- additionalPrice

### Enums
- **OrderStatus:** PENDING, CONFIRMED, PREPARING, READY_FOR_PICKUP, PICKED_UP, DELIVERING, DELIVERED, CANCELLED, REJECTED

### Giải thích mối quan hệ (Order Management)
- **Users — Orders (Một - Nhiều / 1:N):** Một khách hàng có thể đặt nhiều đơn hàng qua `userId`.
- **Restaurants — Orders (Một - Nhiều / 1:N):** Một nhà hàng tiếp nhận nhiều đơn hàng qua `restaurantId`.
- **Addresses — Orders (Một - Nhiều / 1:N):** Mỗi đơn hàng được giao tới một địa chỉ nhận hàng đã chọn qua `addressId`.
- **Vouchers — Orders (Một - Nhiều / 1:N):** Một đơn hàng có thể áp dụng tối đa một mã giảm giá (`voucherId`, có thể null nếu không dùng mã).
- **Orders — OrderItems (Một - Nhiều / 1:N):** Một đơn hàng bao gồm một hoặc nhiều chi tiết món ăn đã đặt qua `orderId`. Đồng thời `OrderItems` tham chiếu tới `Foods` (`foodId`) và lưu cứng tên, đơn giá tại thời điểm đặt để tránh sai lệch lịch sử khi quán đổi giá.
- **OrderItems — OrderItemOptions (Một - Nhiều / 1:N):** Mỗi món trong đơn lưu danh sách các tùy chọn/topping đi kèm qua `orderItemId`.

---

## 6. Payment Management (Quản lý thanh toán)

### Payments
- id
- orderId
- paymentMethodId
- transactionCode
- amount
- status
- paidAt
- createdAt
- updatedAt

### PaymentMethods
- id
- name
- code
- description
- isActive

### Enums
- **PaymentStatus:** PENDING, PROCESSING, SUCCESS, FAILED, REFUNDED

### Giải thích mối quan hệ (Payment Management)
- **Orders — Payments (Một - Nhiều / 1:N):** Một đơn hàng liên kết với giao dịch thanh toán qua `orderId` (cho phép lưu lịch sử nhiều lần thử thanh toán nếu lần đầu thất bại).
- **PaymentMethods — Payments (Một - Nhiều / 1:N):** Một phương thức thanh toán (Tiền mặt COD, VNPay, MoMo, Thẻ...) được dùng cho nhiều giao dịch qua `paymentMethodId`.

---

## 7. Delivery Management (Quản lý giao hàng)

### Deliveries
- id
- orderId
- shipperId
- pickupAddressId
- deliveryAddressId
- deliveryFee
- status
- assignedAt
- pickedUpAt
- deliveredAt

### ShipperLocations
- id
- shipperId
- longitude
- latitude
- recordedAt

### Enums
- **DeliveryStatus:** WAITING, ASSIGNED, PICKED_UP, DELIVERING, DELIVERED, FAILED, CANCELLED

### Giải thích mối quan hệ (Delivery Management)
- **Orders — Deliveries (Một - Một / 1:1):** Mỗi đơn hàng tương ứng với một chuyến vận chuyển duy nhất qua `orderId`.
- **Users — Deliveries (Một - Nhiều / 1:N):** Một tài xế giao hàng (`Users` có vai trò Shipper) có thể thực hiện nhiều chuyến giao hàng qua `shipperId`.
- **RestaurantAddresses / Addresses — Deliveries (Một - Nhiều / 1:N):** Mỗi chuyến giao hàng xác định điểm lấy hàng tại địa chỉ nhà hàng (`pickupAddressId`) và điểm trả hàng tại địa chỉ khách hàng (`deliveryAddressId`).
- **Users — ShipperLocations (Một - Nhiều / 1:N):** Một tài xế gửi lên nhiều bản ghi tọa độ GPS theo từng mốc thời gian (`recordedAt`) qua `shipperId` để theo dõi vị trí trực tuyến.

---

## 8. Review Management (Quản lý đánh giá)

### Reviews
- id
- userId
- restaurantId
- foodId
- orderId
- rating
- comment
- createdAt
- updatedAt

### ReviewImages
- id
- reviewId
- imageUrl
- objectKey

### Giải thích mối quan hệ (Review Management)
- **Users — Reviews (Một - Nhiều / 1:N):** Một người dùng có thể viết nhiều đánh giá qua `userId`.
- **Restaurants / Foods / Orders — Reviews (Một - Nhiều / 1:N):** Mỗi đánh giá gắn với nhà hàng (`restaurantId`), có thể chỉ định cụ thể món ăn (`foodId`) và xác thực từ đơn hàng đã hoàn tất (`orderId`).
- **Reviews — ReviewImages (Một - Nhiều / 1:N):** Một đánh giá có thể đính kèm nhiều hình ảnh thực tế qua `reviewId`.

---

## 9. Voucher Management (Quản lý mã giảm giá)

### Vouchers
- id
- code
- name
- description
- discountType
- discountValue
- minimumOrderAmount
- maximumDiscount
- quantity
- usedQuantity
- startDate
- endDate
- status

### UserVouchers
- id
- userId
- voucherId
- usedAt
- status

### Enums
- **DiscountType:** PERCENTAGE, FIXED_AMOUNT
- **VoucherStatus:** ACTIVE, INACTIVE, EXPIRED
- **UserVoucherStatus:** AVAILABLE, USED, EXPIRED

### Giải thích mối quan hệ (Voucher Management)
- **Users — Vouchers (Nhiều - Nhiều / N:N):** Một người dùng có thể lưu hoặc nhận nhiều mã giảm giá, và một mã giảm giá có thể phát cho nhiều người dùng. Bảng trung gian `UserVouchers` quản lý trạng thái sở hữu và sử dụng mã của từng người dùng thông qua `userId` và `voucherId`.