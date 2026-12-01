# Egg Forge (tên tạm) — Kế hoạch thiết kế game

Game Roblox thể loại nuôi pet. Người chơi xuống núi, đẩy phôi trứng lên đỉnh, dùng búa đập cho trứng lên bậc hiếm với nguy cơ vỡ, rồi ấp nở ra pet đẻ tiền.

Ký hiệu trong tài liệu:
- **[CHỐT]** chủ game đã quyết.
- **[ĐỀ XUẤT]** do Claude đề xuất, chủ game chưa phản đối nhưng cũng chưa xác nhận rõ. Mọi con số đều thuộc loại này và **chưa ai chơi thử để cân bằng**.
- **[MỞ]** chưa quyết.

UI làm theo skill riêng `brick-sim-ui` (dùng chung cho mọi game, không phụ thuộc tài liệu này).

---

## 1. Hướng dẫn một câu

"Đẩy phôi trứng lên đe. Đập cho nó hiếm lên. Dừng lúc nào tùy mày. Vỡ là mất."

## 2. Vòng chơi [CHỐT]

1. Từ đỉnh núi trượt xuống một vùng.
2. Chạm vào một quả phôi, nó dính trước mặt, đẩy lên dốc về đỉnh.
3. Đặt lên đe, đập: trứng to dần, đủ to thì nổ sang bậc kế.
4. Chọn nở luôn hoặc đập tiếp. Vỡ thì mất trứng.
5. Đặt vào ổ ấp trong chuồng, nở ra pet, pet đẻ tiền mỗi giây.
6. Trong lúc chờ ấp thì lên máy tập chân. Tiền mua búa, máy tập, chỗ trong chuồng. Xuống vùng sâu hơn.

Những thứ **không có** [CHỐT]: rebirth, tặng trứng miễn phí, trade pet.

Yêu cầu nền [CHỐT]: vui cả khi chỉ có một người chơi; người mới vào xem hướng dẫn là hiểu ngay; có gacha gây tò mò, có đồ hiếm để nhiều người săn.

---

## 3. Bản đồ

### Bố cục [CHỐT]

```
                    [ ĐỈNH NÚI ]
        quảng trường: đe, shop, Index, máy tập chân
        chuồng người chơi xếp vòng quanh (vùng an toàn)
              ╱            │            ╲
           vùng A        vùng B        vùng C        tầng 1
              │         ╱    ╲            │
           vùng D    vùng E  vùng F    vùng G        tầng 2
              │                 │          │
            ???               ???       vùng H       tầng 3

        [ Ô SỰ KIỆN ] sát quảng trường
        [ CỔNG THẾ GIỚI 2 ] ở quảng trường
```

- Người chơi bắt đầu ở trên cao. Các vùng chia nhánh đi xuống núi. Xuống lấy trứng, đẩy lên.
- Mỗi vùng có tên riêng, màu riêng, loại trứng riêng mang tên vùng (ví dụ Jungle Egg, chữ màu xanh rừng).
- Phôi rải sẵn khắp nơi trong vùng.
- Trứng vùng tầng dưới phải đẩy xuyên qua các tầng trên mới về tới đỉnh.

### Chi tiết [ĐỀ XUẤT]

- Đường lên: dốc thoải là chính, có **gờ nghỉ** từng đoạn; vài đoạn dốc đứng làm đường tắt bên cạnh đường vòng an toàn.
- Mỗi vùng một kiểu chướng ngại (bùn làm chậm, cầu hẹp, băng trơn, mép dung nham, trọng lực thấp).
- Đường xuống: máng trượt từ đỉnh tới từng vùng đã tới được.
- Càng vào sâu trong một vùng, phôi càng dày và tỉ lệ gặp Phôi Lạ càng cao.
- Nên có vài lối lên đỉnh, không dồn về một cổng, để giảm phục kích.

### Chặn người mới nhảy cóc [ĐỀ XUẤT]

Không khóa cổng. Ai cũng đi vào được mọi vùng để nhìn. Mỗi loại trứng ghi "Cần Sức Chân N"; **chưa đủ Sức Chân thì không dính được quả trứng đó**. (Phải chặn hẳn chứ không chỉ làm chậm, nếu không người cấp cao bỏ trứng xịn sát cổng cho người mới lấy, thành tặng trứng trá hình.)

### Mở rộng về sau [ĐỀ XUẤT]

- Nối vùng mới vào cuối nhánh (mỗi nhánh sâu tối đa 3), cuối mỗi nhánh để sẵn lối "???".
- Một ô đất trống sát quảng trường cho vùng sự kiện dịp lễ.
- Thế giới 2 qua cổng dịch chuyển, mở khi hoàn thành một tỉ lệ Index của Thế giới 1 (không tính các ô Đột biến).

### [MỞ]

Số vùng và tên vùng lúc ra mắt.

---

## 4. Đẩy trứng

### [CHỐT]

- Trứng to ngang hoặc nhỏ hơn nhân vật một chút.
- Trứng **dính vào người lúc đẩy, không dùng vật lý**.
- Một chỉ số duy nhất là **Sức Chân**, tập trên **một máy tập chân**.

### [ĐỀ XUẤT]

- Chạm vào phôi là dính trước mặt. Mỗi người một quả. Có nút thả, thả thì trứng nằm yên tại chỗ.
- Đang đẩy thì đi chậm hơn, tùy trứng nặng so với Sức Chân; lên dốc chậm thêm.
- Đang đẩy thì không vung búa được, muốn đánh phải thả trứng.
- Bị đập trúng thì trứng tuột ra, trượt về gờ nghỉ gần nhất. Ai chạm trước (và đủ Sức Chân) thì đẩy tiếp.
- Trứng thuộc về người mang nó qua cổng đỉnh núi.
- Trứng chỉ mất khi người đẩy bị hất xuống sông, dung nham, vực lúc đang dính trứng, hoặc khi vỡ trên đe.
- Trứng bỏ không quá lâu thì tự biến mất.
- Máy chủ đặt vị trí trứng theo người đẩy và vẫn kiểm tra thời gian leo của từng quả để chống gian lận.

### Máy tập chân [ĐỀ XUẤT]

- Sức Chân quyết định: đẩy được trứng nặng cỡ nào, đẩy lên dốc nhanh bao nhiêu, chạy tay không nhanh bao nhiêu.
- Đứng lên máy là tự tăng, treo máy được. Bấm đúng nhịp thì tăng nhanh hơn. Pet đứng cạnh cho thêm hệ số.
- Máy có nhiều cấp mua bằng tiền trong game. Mỗi cấp có trần, để treo máy không nhảy cóc được vùng.

---

## 5. Trứng và bậc hiếm

### [CHỐT]

- Phôi lấy ở vùng khó thì vốn đã xịn hơn (mức tiền gốc cao hơn). Nhưng đó chỉ là phôi.
- Phôi nào mới lấy về cũng ở bậc thấp nhất. Mang về đập mới lên bậc.
- Thang bậc: **Phôi → Rare → Epic → Legendary → Mythic → Divine**. Divine là bậc cuối.
- Đập thì trứng **to dần**, **glow và hiệu ứng tăng dần**; đủ to thì **nổ sang hình dạng bậc kế**. Vỡ thì mất trứng luôn.
- Phôi chưa đập vẫn nở được, nhưng ra **con đểu**.
- Tên trứng viết màu của vùng; bậc hiếm viết màu của bậc.
- **Form Đột biến** là đỉnh của một quả trứng thường đập tới cùng. Hệ số **gấp đôi Divine**. Trứng to **×100**, kèm hiệu ứng.
- Tiền mỗi giây nhân theo vùng; vùng xịn nhất hệ số phải khủng.
- Divine khó lên nên giá trị phải cao.

### Chống hiểu nhầm [ĐỀ XUẤT]

Người chơi không được nghĩ rằng trên map có sẵn trứng hiếm hơn để săn.

- Bậc thấp nhất gọi là **PHÔI** (RAW), không gọi là Common. Trên map không bao giờ hiện chữ độ hiếm.
- Nhãn trên trứng ngoài map: tên vùng, `PHÔI ○○○○○○`, "Mang về đe để đập".
- Mọi phôi trong cùng một vùng giống hệt nhau: xỉn, không glow. Màu và ánh sáng chỉ xuất hiện trên đe.
- Hướng dẫn 30 giây đầu, không bỏ qua được: đẩy một quả phôi, đập 2 nhát chắc thành công cho nổ sang Rare, hiện hai nút NỞ LUÔN / ĐẬP TIẾP.
- Cạnh đe có bảng vẽ thang 6 bậc, "Phôi nào cũng lên được Divine".

### Hệ số bậc [ĐỀ XUẤT]

| Bậc | Hệ số |
|---|---|
| Phôi (con đểu) | ×1 |
| Rare | ×3 |
| Epic | ×10 |
| Legendary | ×40 |
| Mythic | ×200 |
| Divine | ×5.000 |
| Đột biến | ×10.000 |

### Mức gốc theo vùng [ĐỀ XUẤT]

Nhảy vọt dần: $1 → $10 → $250 → $15K → $2,5M mỗi giây. Số lớn hiển thị rút gọn (K, M, B, T, Qa).

**Tiền/giây = mức gốc của vùng × hệ số bậc × biến thể màu.**

Divine của vùng N ngang khoảng một con Epic của vùng N+2. Trứng vùng rẻ lên Divine vẫn đáng khoe nhưng không vượt trứng vùng sâu.

### Kích cỡ trứng theo bậc [ĐỀ XUẤT]

Phôi ×1, Rare ×1,2, Epic ×1,5, Legendary ×2, Mythic ×4, Divine ×4–5 (vẫn nằm trên đe), Đột biến ×100 (bay lên trời, treo trên chuồng trong lúc ấp, cả server thấy, trời đổi màu theo vùng, thông báo toàn server).

---

## 6. Đập trứng

### [CHỐT]

- Mỗi nhát có thể: lên, **trượt**, **vỡ hỏng**, hoặc **jackpot**.
- Bậc càng cao thì tỉ lệ vỡ càng tăng, tỉ lệ jackpot cũng tăng.
- **Nhát lên size thì an toàn** (chỉ lên hoặc trượt). **Nhát làm trứng nổ sang bậc kế mới là nhát cược.**
- **Divine max size phải qua một nhát cược cuối** mới thành Đột biến. Vỡ thì mất.
- Jackpot hai mức như bảng dưới.

### Bảng tỉ lệ nhát cược [ĐỀ XUẤT]

| Trứng đang ở | Lên bậc | Trượt | Vỡ | Jackpot | Mega Jackpot |
|---|---|---|---|---|---|
| Phôi | 65% | 22,9% | 10% | 2% | 0,1% |
| Rare | 55% | 21,7% | 18% | 5% | 0,3% |
| Epic | 42% | 19,4% | 30% | 8% | 0,6% |
| Legendary | 28% | 14% | 45% | 12% | 1% |
| Mythic | 15% | 3% | 60% | 20% | 2% |

| Trứng đang ở | Jackpot | Mega Jackpot |
|---|---|---|
| Phôi | Nhảy 3 bậc (Legendary) | Thẳng lên Divine |
| Rare | Nhảy 3 bậc (Mythic) | Thẳng lên Divine |
| Epic | Thẳng lên Divine | Divine đã max size |
| Legendary | Thẳng lên Divine | Thành Đột biến |
| Mythic | Divine đã max size | Thành Đột biến, chắc chắn con hiếm hơn |

Với bảng này khoảng 1 trên 14 quả phôi sống tới Divine. Tỉ lệ của nhát cược cuối ở Divine: **[MỞ]**.

### Chi tiết [ĐỀ XUẤT]

- Tỉ lệ của nhát kế tiếp luôn hiện trên màn hình trước khi bấm.
- Mỗi nhát tốn tiền, giá tăng theo bậc. Búa gỗ miễn phí ở vài bậc đầu. Giá nhát cược ở Divine là chỗ tiêu tiền lớn nhất game.
- Mỗi bậc chỉ 2–3 nhát lên size, hoặc có thanh canh nhịp (đập đúng lúc lên 2 nấc), để đoạn này không nhàm.
- Trượt = không có gì xảy ra, chỉ mất tiền nhát búa.
- Khi vỡ, bóng con pet đáng lẽ nở ra bay vụt lên trời.
- Jackpot: trứng nháy vàng, nổ liên tiếp qua từng bậc. Mega Jackpot: màn hình trắng, chữ cầu vồng, thông báo toàn server.
- Mỗi người có đe riêng trong chuồng; đe ở quảng trường để khoe.
- Búa xịn hơn thì tỉ lệ đập tốt hơn.
- Lưu ý cân bằng: tính thuần bằng tiền thì đập từ Mythic lên Divine luôn lời hơn dừng. Nếu thấy ai cũng đập tới cùng thì hạ hệ số Divine hoặc tăng tỉ lệ vỡ ở Mythic.

---

## 7. Ấp, nở, gacha

### [ĐỀ XUẤT]

- Thời gian ấp tăng theo bậc (khoảng 10 giây đến 4 giờ). Ban đêm trong game ấp nhanh hơn; pet hỗ trợ giảm thời gian; số ổ ấp có hạn.
- Trứng đang ấp và pet trong chuồng không ai lấy được.
- Lúc nở lộ từng lớp: bóng đen → con gì → biến thể màu → con số "1 trên X" và thông báo server nếu đủ hiếm.
- Gacha lúc nở: con nào trong bậc đó, rồi biến thể màu (Vàng 1/20, Cầu vồng 1/100, Hắc ám 1/1000). Không có Huge/Titanic; "size" chỉ dùng cho trứng.

### Index

- Mỗi vùng một trang: ô đầu là con đểu, tiếp theo là pet từng bậc, **hai ô cuối là 2 con xịn nhất, chỉ ra từ form Đột biến** [CHỐT], hiện bóng đen khi chưa có.
- Đủ trang thì có hệ số tiền nhỏ vĩnh viễn [ĐỀ XUẤT].

---

## 8. Trứng thừa, bán, ghép

### [CHỐT]

- Pet thừa **bán được ở shop** lấy tiền.
- Pet **ghép được**.
- **Không có trade.**

### [ĐỀ XUẤT]

- Ghép 3 con giống nhau lên một biến thể màu.
- Số chỗ trong chuồng có hạn và là cái phanh chính của kinh tế; mua thêm bằng tiền trong game.

---

## 9. Phôi đột biến và trứng shop

### [CHỐT]

- Có **phôi đột biến sẵn**. Nó bỏ qua thang bậc, **chỉ đập lên size rồi max**.
- Mua trứng trong shop có thể ra phôi đột biến.
- **Không tặng trứng miễn phí.** Chỉ tặng được bằng Robux. Tặng 50 trứng cho người mới để họ phát triển nhanh.
- Trứng shop là **dòng giới hạn**, **mỗi 2 tuần ra một trứng mới**.
- Mỗi đợt là **một trang Index 10–12 con**.

### [ĐỀ XUẤT]

- Phôi Lạ trên núi: thỉnh thoảng một quả phôi sinh ra đã đột biến (khoảng 1/2.000, vùng sâu cao hơn). Trông khác hẳn mọi phôi khác, cả vùng nhìn thấy, guardian đuổi dai hơn khi đẩy nó. Chủ game chấp nhận việc người chơi nhảy server để săn [CHỐT: kệ].
- Phôi đột biến bắt đầu ở Divine; đập lên size tới max là thành Đột biến. Phôi đột biến mua từ shop không vỡ, đập trượt chỉ mất tiền búa.
- Trứng shop vào thẳng chuồng, không cần đẩy lên núi, đập như mọi trứng.
- Mỗi trứng bán 14 ngày rồi gỡ vĩnh viễn, không bán lại. Dịp lễ thì thay bằng trứng đặc biệt kèm vùng sự kiện.
- Trang 12 con: Phôi 1, Rare 3, Epic 2, Legendary 2, Mythic 1, Divine 1, Đột biến 2. Đủ trang có huy hiệu vĩnh viễn. Ô bỏ lỡ để trống mãi, có ghi ngày.
- Pet giới hạn lấy mức gốc theo vùng sâu nhất của chủ, chốt tại lúc nở; phải nở trước khi hết đợt.
- Shop hiện bóng đen và đếm ngược của trứng kế tiếp. Mỗi đợt cho một quả miễn phí qua nhiệm vụ.
- Robux cũng bán đồ tiện ích: hệ số tập ×2, ×2 tiền, ×2 may mắn toàn server, thêm ổ ấp, VIP.

### [MỞ]

- Trứng quà tặng tính mức gốc theo vùng của người nhận hay người tặng. Theo người nhận thì người mới nhận 50 con yếu mãi mãi, ngược với ý "phát triển nhanh". Claude đề nghị theo người tặng.
- Người không trả Robux có kiếm thêm được trứng giới hạn bằng nhiệm vụ không.

---

## 10. Búa, đập nhau, guardian

### [CHỐT]

- Người chơi **có sẵn búa**, dùng để **đập nhau**.
- **Guardian không đập được.**
- Không cần vùng bảo vệ người mới: trứng tầng 1 là trứng đểu, cướp cũng không được gì.

### [ĐỀ XUẤT]

- Đập trúng người: văng ra, choáng khoảng 1 giây, tuột trứng. Không có máu, không ai chết.
- Trứng không vỡ vì bị đập.
- Búa hồi chiêu khoảng 2 giây; bị đập xong miễn nhiễm 3 giây; quảng trường và chuồng là vùng an toàn.
- Mọi búa đẩy văng như nhau; búa xịn chỉ khác tỉ lệ đập trứng.
- Guardian đi tuần khắp vùng, báo đòn trước khoảng 1 giây, có vùng canh, chạy thoát được nếu Sức Chân đủ. Guardian vùng đầu chậm và dễ né.
- Búa còn đập được NPC trộm và đá lăn.

---

## 11. Chơi một mình [CHỐT yêu cầu, chi tiết ĐỀ XUẤT]

Không phần nào của vòng chơi cần người khác: guardian, đá lăn, NPC trộm nhắm vào trứng bị thả, NPC đẩy trứng trên cùng đường, sự kiện hẹn giờ (mưa trứng, báo động Phôi Lạ), máy tập trong lúc chờ ấp.

Vì đẩy trứng không còn vật lý, đoạn lên núi vui hay không là nhờ guardian, chướng ngại, búa và lựa chọn đường. Khi chơi một mình hai thứ đầu phải được làm kỹ.

---

## 12. Cập nhật về sau [ĐỀ XUẤT]

Từ rẻ tới đắt: trứng giới hạn mỗi 2 tuần → biến thể màu mới (nhân lên mọi pet đã có) → búa, đe mới → vùng sự kiện → vùng mới cuối nhánh → thế giới mới.

Phải làm đúng từ đầu: nội dung nằm trong bảng dữ liệu, không viết cứng trong code; pet ghép từ bộ phận (thân, tai, sừng, cánh, màu) để một trang 12 con chỉ là một bảng màu cộng 2–3 bộ phận mới.

---

## 13. Quy định Roblox (phải kiểm tra lại trước khi phát hành)

- Vật phẩm ngẫu nhiên trả bằng Robux phải công khai tỉ lệ, kể cả tỉ lệ ra phôi đột biến, và phải tắt ở những nước cấm.
- Tặng trong game thường cần người nhận ở cùng server, hoặc phải lưu quà chờ nhận.

---

## 14. Rủi ro đã biết

- Đẩy trứng giờ chỉ là đi chậm với quả trứng dính trước mặt. Nếu guardian và chướng ngại nhạt thì đoạn lên núi thành đi bộ chờ.
- Không có rebirth nên tiền chỉ tăng một chiều; cần đủ chỗ tiêu, không thì người chơi lâu mua hết mọi thứ.
- Một người làm: nhịp 12 pet mỗi 2 tuần chỉ khả thi nếu pet ghép từ bộ phận. Nên chuẩn bị sẵn 3 đợt trước khi mở game.
- Nhảy server săn Phôi Lạ (đã chấp nhận).
- Trứng ×100 trên trời: chưa quy định treo ở đâu khi có nhiều quả, và giữ thế nào khi chủ thoát game.

---

## 15. Thứ tự làm

1. Bản thử xám: một con dốc, hai gờ nghỉ, một guardian, một bot cầm búa, một quả trứng dính. Không vui thì dừng lại sửa.
2. Đe: lên size, nhát cược, vỡ, jackpot, trứng to dần và nổ sang bậc.
3. Ấp, nở, pet đẻ tiền, chuồng, bán và ghép.
4. Máy tập chân, Sức Chân, hai vùng đầu.
5. Shop, trứng giới hạn, Index.
6. Các vùng còn lại, sự kiện, Phôi Lạ, bán hàng bằng Robux.

Nên có một bản mô phỏng kinh tế (nhập tỉ lệ, giá, số giờ chơi) trước khi chốt con số.

## 16. Màn hình cần làm (theo `brick-sim-ui`)

HUD (tiền, Sức Chân, gợi ý yêu cầu của vùng), Đe (trứng ở giữa, thanh size, bảng tỉ lệ nhát kế, nút NỞ / ĐẬP, giá nhát búa), Nở trứng, Shop có banner trứng giới hạn và nút quà, Index (trang vùng và trang giới hạn), Máy tập và nâng búa, Bán và ghép pet, Cài đặt. Không có màn Rebirth.
