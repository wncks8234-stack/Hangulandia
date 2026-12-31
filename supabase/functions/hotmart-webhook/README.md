# Hotmart(OXXO · 계좌이체) 켜는 순서

카드 · PayPal은 Paddle, OXXO · 계좌이체는 Hotmart(2026-12-30 12:43 사장님). 코드는 다 있고 **지금은 꺼져 있음**. 앞 단계가 안 됐으면 다음으로 가지 않는다.

1. **사장님**: Paddle 실제 계정 심사 통과 → hotmart.com 가입(한국에서, VPN 없이, 개인 계정, Payoneer와 이름 같게), 신분증과 얼굴 확인. 비밀번호 · 인증 번호는 사장님만
2. Hotmart에 씨앗 상품: 온라인 강의, **외부 수강 공간** `https://coreanayoolmi.com/me`, 가격 100페소(US$5), 보장 기간 15일, 결제 방법은 OXXO와 SPEI만 켬(카드는 끔), 결제 뒤 화면 `https://coreanayoolmi.com/me`. 글은 아래
3. 서버: `supabase/migrations/20261230000008_hotmart.sql` 적용 → 함수 `hotmart-webhook` 올리기(`verify_jwt` false)
4. **사장님**: Hotmart 도구 → 웹훅의 비밀값(hottok)을 Supabase → Edge Functions → Secrets에 `HOTMART_HOTTOK`으로. 채팅 · 저장소에 적지 않음
5. Hotmart 웹훅: 주소 `https://ycjnjjcmnxwsgclllzch.supabase.co/functions/v1/hotmart-webhook`, 버전 2.0.0, 구매 알림 모두
6. `update pay_hotmart set product_id='<상품 번호>', url='https://pay.hotmart.com/<코드>', in_use=true where level='LH'` → 관리자에게만 보임. 실제로 한 번 사서 열리고, 환불해서 닫히는 것 확인. **`sck` 번호가 알림에 그대로 돌아오는지** 꼭 보기(`pay_events`의 result가 granted)
7. 홈페이지가 올라가 있어야 고르는 창이 나옴. 다 맞으면 `admin_only=false`
8. 약관 · 처리방침에 Hotmart를 판매 대행사로 한 줄 더하기

끄기 = `in_use=false`(이미 낸 결제의 알림은 계속 처리됨). 시험: `tools/qa/hotmart/`(test.sql 서버 사본 · test.mjs 함수 · ui.py 화면).
막힌 결제는 관리자 화면의 막힌 결제 칸에 나옴(표 없음 · 이미 쓴 표 · 모르는 상품).

## 상품 글(스페인어)
- 이름: Semilla · Aprende a leer hangul con Yoolmi
- 소개: Aprende a leer y escribir coreano desde cero, en español. 4 clases grabadas, 4 libros en PDF y la app Hangulandia para practicar cada día. Tienes 30 días de acceso desde tu pago.
- 어디서 공부: Después de pagar, entra en coreanayoolmi.com/me con tu cuenta de Google. Tu nivel se abre solo.
