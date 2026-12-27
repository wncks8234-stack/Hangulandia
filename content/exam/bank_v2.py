# 2026-12-23 율미 결정: 시험 문제 은행 v2 (레벨마다 50개, 핵심 개념만, 듣기·그림·꼬는 문제 없음)
# 보기의 첫 번째가 정답이에요. 서버가 섞어서 보여 줘요.
FILL = ('빈칸에 알맞은 것은?', '¿Qué va en el hueco?')
READ = ('어떻게 읽어요?', '¿Cómo se lee?')
SAY = ('이럴 때 뭐라고 해요?', '¿Qué dices en este caso?')

def q(ch, ask, stem, hint, opts):
    return dict(ch=ch, ask=ask, stem=stem, hint=hint, opts=opts)

LH = [
 # 1강 자음 · 모음
 q(1, ('모음은 어느 것이에요?', '¿Cuál es una vocal?'), '', '', ['ㅏ','ㄱ','ㄴ','ㅁ']),
 q(1, ('자음은 어느 것이에요?', '¿Cuál es una consonante?'), '', '', ['ㅂ','ㅓ','ㅗ','ㅣ']),
 q(1, ('이 글자는 어떤 소리예요?', '¿Qué sonido tiene esta letra?'), 'ㄴ', '', ['n','m','r','g']),
 q(1, ('이 글자는 어떤 소리예요?', '¿Qué sonido tiene esta letra?'), 'ㅁ', '', ['m','n','b','s']),
 q(1, ('이 글자는 어떤 소리예요?', '¿Qué sonido tiene esta letra?'), 'ㅅ', '', ['s','j','h','t']),
 q(1, ('이 글자는 어떤 소리예요?', '¿Qué sonido tiene esta letra?'), 'ㅗ', '', ['o','u','eo','a']),
 q(1, ('이 글자는 어떤 소리예요?', '¿Qué sonido tiene esta letra?'), 'ㅜ', '', ['u','o','eu','i']),
 q(1, ('이 글자는 어떤 소리예요?', '¿Qué sonido tiene esta letra?'), 'ㄹ', '', ['r · l','n','d','g']),
 q(1, READ, '아', '', ['a','nga','ma','ha']),
 q(1, READ, '가', '', ['ga','na','da','ma']),
 q(1, READ, '나무', '', ['namu','mamu','nabu','ramu']),
 q(1, READ, '사람', '', ['saram','sanam','jaram','haram']),
 q(1, ('ㄷ과 ㅗ를 합치면?', 'ㄷ + ㅗ = ?'), '', '', ['도','고','두','로']),
 # 2강 쌍자음 · 복합 모음
 q(2, ('ㄲ은 어느 자음을 두 번 쓴 거예요?', 'ㄲ es la consonante doble de…'), 'ㄲ', '', ['ㄱ','ㄷ','ㅂ','ㅈ']),
 q(2, ('쌍자음은 어느 것이에요?', '¿Cuál es una consonante doble?'), '', '', ['ㅆ','ㅅ','ㅎ','ㅊ']),
 q(2, ('이 글자는 어떤 소리예요?', '¿Qué sonido tiene esta letra?'), 'ㅃ', '', ['pp','b','p','m']),
 q(2, ('이 글자는 어떤 소리예요?', '¿Qué sonido tiene esta letra?'), 'ㅉ', '', ['jj','j','ch','s']),
 q(2, ('ㅏ와 ㅣ를 합치면?', 'ㅏ + ㅣ = ?'), '', '', ['ㅐ','ㅔ','ㅚ','ㅢ']),
 q(2, ('ㅗ와 ㅏ를 합치면?', 'ㅗ + ㅏ = ?'), '', '', ['ㅘ','ㅝ','ㅙ','ㅟ']),
 q(2, ('ㅜ와 ㅓ를 합치면?', 'ㅜ + ㅓ = ?'), '', '', ['ㅝ','ㅘ','ㅞ','ㅚ']),
 q(2, ('이 글자는 어떤 소리예요?', '¿Qué sonido tiene esta letra?'), 'ㅑ', '', ['ya','a','yo','yu']),
 q(2, ('이 글자는 어떤 소리예요?', '¿Qué sonido tiene esta letra?'), 'ㅕ', '', ['yeo','eo','yo','ya']),
 q(2, READ, '과', '', ['gwa','go','gwo','ga']),
 q(2, READ, '왜', '', ['wae','wa','wo','we']),
 q(2, READ, '의자', '', ['uija','eija','ija','wija']),
 q(2, READ, '쌀', '', ['ssal','sal','jal','chal']),
 # 3강 받침 · 발음 규칙
 q(3, ('받침은 어느 것이에요?', '¿Cuál es el batchim (consonante final)?'), '한', '', ['ㄴ','ㅎ','ㅏ','ㄹ']),
 q(3, ('받침이 있는 말은?', '¿Qué palabra tiene batchim?'), '', '', ['책','나','바다','우유']),
 q(3, ('받침이 없는 말은?', '¿Qué palabra no tiene batchim?'), '', '', ['아기','집','물','산']),
 q(3, READ, '밥', '', ['bap','bab','bam','ban']),
 q(3, READ, '옷', '', ['ot','os','oj','on']),
 q(3, READ, '꽃', '', ['kkot','kkoch','kkos','kon']),
 q(3, READ, '부엌', '', ['bueok','bueot','bueon','bueom']),
 q(3, ('받침 ㅅ · ㅈ · ㅊ은 같은 소리가 나요. 어떤 소리예요?', 'El batchim ㅅ · ㅈ · ㅊ suena igual. ¿Cómo suena?'), '', '', ['t','s','j','ch']),
 q(3, ('소리 나는 대로 쓰면?', '¿Cómo se pronuncia?'), '음악', '', ['으막','음가','은막','음각']),
 q(3, ('소리 나는 대로 쓰면?', '¿Cómo se pronuncia?'), '한국어', '', ['한구거','한국거','항구거','한구어']),
 q(3, ('소리 나는 대로 쓰면?', '¿Cómo se pronuncia?'), '옷이', '', ['오시','오치','오디','오이']),
 q(3, ('소리 나는 대로 쓰면?', '¿Cómo se pronuncia?'), '좋아요', '', ['조아요','조하요','조다요','존아요']),
 # 4강 실전 읽기 · 인사
 q(4, SAY, '', 'Hola (cortés)', ['안녕하세요','감사합니다','미안해요','안녕히 가세요']),
 q(4, SAY, '', 'Gracias', ['감사합니다','안녕하세요','괜찮아요','반가워요']),
 q(4, SAY, '', 'Lo siento', ['미안해요','고마워요','반가워요','잘 자요']),
 q(4, SAY, '', 'Mucho gusto', ['반가워요','미안해요','괜찮아요','아니요']),
 q(4, SAY, '', 'Sí', ['네','아니요','안녕','왜요']),
 q(4, SAY, '', 'No', ['아니요','네','예','좋아요']),
 q(4, SAY, '', 'Adiós (a quien se va)', ['안녕히 가세요','안녕히 계세요','안녕하세요','잘 먹겠습니다']),
 q(4, SAY, '', 'Adiós (a quien se queda)', ['안녕히 계세요','안녕히 가세요','안녕하세요','잘 먹었습니다']),
 q(4, SAY, '', 'Está bien / No pasa nada', ['괜찮아요','미안해요','감사합니다','반가워요']),
 q(4, READ, '커피', '', ['keopi','kopi','keobi','gopi']),
 q(4, READ, '학교', '', ['hakgyo','hakyo','hago','hakgo']),
 q(4, READ, '서울', '', ['Seoul','Seol','Sewul','Sinul']),
]

SS = [
 # 1강 자기소개
 q(1, FILL, '저는 학생___.', 'Soy estudiante.', ['이에요','예요','이다','은요']),
 q(1, FILL, '저는 의사___.', 'Soy médico.', ['예요','이에요','에요','이요']),
 q(1, FILL, '저___ 마리아예요.', 'Yo soy María.', ['는','은','를','에']),
 q(1, FILL, '만나서 ___.', 'Encantado de conocerte.', ['반가워요','미안해요','고마워요','괜찮아요']),
 q(1, FILL, '저는 멕시코 ___이에요.', 'Soy mexicano/a.', ['사람','나라','이름','학생']),
 q(1, FILL, '저는 스페인___ 왔어요.', 'Vengo de España.', ['에서','에','을','는']),
 q(1, FILL, '저는 스물다섯 ___이에요.', 'Tengo 25 años.', ['살','시','개','명']),
 # 2강 물건과 장소
 q(2, FILL, '이것___ 뭐예요?', '¿Qué es esto?', ['은','를','에','도']),
 q(2, FILL, '화장실이 어디___?', '¿Dónde está el baño?', ['예요','이에요','에요','해요']),
 q(2, FILL, '책이 가방 ___ 있어요.', 'El libro está dentro de la mochila.', ['안에','안을','안이','안도']),
 q(2, FILL, '저는 도서관___ 가요.', 'Voy a la biblioteca.', ['에','에서','의','이']),
 q(2, FILL, '저는 카페___ 공부해요.', 'Estudio en el café.', ['에서','에','를','가']),
 q(2, FILL, '펜이 ___?', '¿Tienes bolígrafo?', ['있어요','이에요','해요','가요']),
 q(2, FILL, '___ 사람은 누구예요?', '¿Quién es esta persona?', ['이','이것','여기','이거']),
 # 3강 날짜와 시간
 q(3, FILL, '지금 세 ___예요.', 'Son las tres.', ['시','분','살','월']),
 q(3, FILL, '세 시 삼십 ___이에요.', 'Son las tres y media.', ['분','시','일','살']),
 q(3, FILL, '오늘은 월요일___.', 'Hoy es lunes.', ['이에요','예요','에요','이요']),
 q(3, FILL, '___ 시에 만나요?', '¿A qué hora nos vemos?', ['몇','뭐','어디','누구']),
 q(3, FILL, '생일이 ___예요?', '¿Cuándo es tu cumpleaños?', ['언제','어디','누구','뭐']),
 q(3, ('어떻게 읽어요?', '¿Cómo se lee?'), '6월', 'junio', ['유월','육월','육일','여섯월']),
 # 4강 날씨와 옷
 q(4, FILL, '오늘 날씨가 ___.', 'Hoy hace calor.', ['더워요','추워요','시원해요','흐려요']),
 q(4, FILL, '비가 ___.', 'Llueve.', ['와요','해요','있어요','먹어요']),
 q(4, FILL, '추워요. 그래서 코트를 ___.', 'Hace frío. Por eso me pongo el abrigo.', ['입어요','신어요','써요','먹어요']),
 q(4, FILL, '운동화를 ___.', 'Me pongo los tenis.', ['신어요','입어요','써요','해요']),
 q(4, FILL, '모자를 ___.', 'Me pongo el gorro.', ['써요','신어요','입어요','와요']),
 q(4, FILL, '날씨가 ___?', '¿Qué tal el clima?', ['어때요','뭐예요','어디예요','누구예요']),
 # 5강 기분과 몸 상태
 q(5, FILL, '머리가 ___.', 'Me duele la cabeza.', ['아파요','좋아요','커요','바빠요']),
 q(5, FILL, '오늘 기분이 ___.', 'Hoy estoy de buen humor.', ['좋아요','아파요','추워요','비싸요']),
 q(5, FILL, '목이 ___. 물 주세요.', 'Tengo sed. Agua, por favor.', ['말라요','고파요','커요','졸려요']),
 q(5, FILL, '배가 ___. 밥 먹어요.', 'Tengo hambre. Voy a comer.', ['고파요','불러요','슬퍼요','바빠요']),
 q(5, ('-아요/어요로 바꾸면?', 'Con -아요/어요 queda…'), '바쁘다', 'estar ocupado', ['바빠요','바뻐요','바쁘요','바빠어요']),
 q(5, FILL, '괜찮아요? — 네, ___.', '¿Estás bien? — Sí, estoy bien.', ['괜찮아요','아파요','미안해요','슬퍼요']),
 # 6강 카페에서 주문하기
 q(6, FILL, '아메리카노 한 잔 ___.', 'Un americano, por favor.', ['주세요','있어요','해요','마셔요']),
 q(6, FILL, '커피 두 ___ 주세요.', 'Dos cafés, por favor.', ['잔','명','살','시']),
 q(6, FILL, '아니요, ___해 주세요.', 'No, para llevar, por favor.', ['포장','주문','계산','메뉴']),
 q(6, FILL, '얼마___?', '¿Cuánto es?', ['예요','이에요','해요','있어요']),
 q(6, FILL, '___ 커피 주세요.', 'Un café caliente, por favor.', ['따뜻한','차가운','작은','맛있는']),
 q(6, FILL, '케이크도 있어요? — 네, ___.', '¿También hay pastel? — Sí, hay.', ['있어요','없어요','주세요','마셔요']),
 # 7강 과거와 미래
 q(7, FILL, '어제 친구를 ___.', 'Ayer vi a mi amigo.', ['만났어요','만나요','만날 거예요','만나고']),
 q(7, FILL, '내일 영화를 볼 ___예요.', 'Mañana voy a ver una película.', ['거','수','때','데']),
 q(7, ('지난 일(과거)로 바꾸면?', 'En pasado queda…'), '먹다', 'comer', ['먹었어요','먹았어요','먹어요','먹을 거예요']),
 q(7, ('지난 일(과거)로 바꾸면?', 'En pasado queda…'), '가다', 'ir', ['갔어요','가었어요','가요','갈 거예요']),
 q(7, ('지난 일(과거)로 바꾸면?', 'En pasado queda…'), '하다', 'hacer', ['했어요','하았어요','해요','할 거예요']),
 q(7, FILL, '어제 뭐 ___?', '¿Qué hiciste ayer?', ['했어요','할 거예요','하고 싶어요','하세요']),
 # 8강 나의 꿈과 한국 여행
 q(8, FILL, '한국에 가___ 싶어요.', 'Quiero ir a Corea.', ['고','서','면','지만']),
 q(8, FILL, '저는 한국어 선생님이 되고 ___.', 'Quiero ser maestra de coreano.', ['싶어요','있어요','해요','봐요']),
 q(8, FILL, '서울에서 경복궁에 ___ 거예요.', 'En Seúl voy a ir a Gyeongbokgung.', ['갈','가','간','가고']),
 q(8, FILL, '비행기 표를 ___.', 'Compro el boleto de avión.', ['사요','타요','입어요','마셔요']),
 q(8, FILL, '지하철을 ___.', 'Tomo el metro.', ['타요','사요','먹어요','신어요']),
 q(8, FILL, '한국어를 잘하고 싶어요. 그래서 매일 ___.', 'Quiero hablar bien coreano. Por eso estudio todos los días.', ['공부해요','아파요','추워요','잤어요']),
]

GE = [
 # 1강 조사
 q(1, FILL, '친구___ 같이 가요.', 'Voy con mi amigo.', ['와','를','에','의']),
 q(1, FILL, '저는 사과___ 좋아해요.', 'Me gustan las manzanas.', ['를','가','에','와']),
 q(1, FILL, '학교___ 집까지 걸어가요.', 'Camino de la escuela a la casa.', ['에서','에','를','와']),
 q(1, FILL, '이것은 제 친구___ 책이에요.', 'Es el libro de mi amigo.', ['의','를','에','와']),
 q(1, FILL, '저___ 커피를 좋아해요.', 'A mí también me gusta el café.', ['도','를','의','에서']),
 q(1, FILL, '아침___ 운동해요.', 'Hago ejercicio en la mañana.', ['에','에서','를','와']),
 q(1, FILL, '펜___ 써요.', 'Escribo con bolígrafo.', ['으로','로','를','에서']),
 # 2강 동사 · 형용사 · 어미
 q(2, ('어떤지 말하는 단어는?', '¿Qué palabra describe cómo es algo?'), '', '', ['예쁘다','먹다','가다','읽다']),
 q(2, ('하는 일을 말하는 단어는?', '¿Qué palabra expresa una acción?'), '', '', ['마시다','크다','춥다','좋다']),
 q(2, ('-아요/어요로 바꾸면?', 'Con -아요/어요 queda…'), '듣다', 'escuchar', ['들어요','듣어요','드어요','들아요']),
 q(2, ('-아요/어요로 바꾸면?', 'Con -아요/어요 queda…'), '덥다', 'hacer calor', ['더워요','덥어요','더바요','더와요']),
 q(2, ('-아요/어요로 바꾸면?', 'Con -아요/어요 queda…'), '모르다', 'no saber', ['몰라요','모르어요','모라요','몰러요']),
 q(2, ('-아요/어요로 바꾸면?', 'Con -아요/어요 queda…'), '공부하다', 'estudiar', ['공부해요','공부하아요','공부하어요','공부요']),
 q(2, ('-(스)ㅂ니다로 바꾸면?', 'Con -(스)ㅂ니다 queda…'), '가다', 'ir', ['갑니다','가습니다','갔니다','가니다']),
 # 3강 관형사 · 수 · 부사
 q(3, FILL, '사과 ___ 개', 'tres manzanas', ['세','셋','삼','석']),
 q(3, FILL, '학생 ___ 명', 'dos estudiantes', ['두','둘','이','이개']),
 q(3, ('어떻게 읽어요?', '¿Cómo se lee?'), '15,000원', '', ['만 오천 원','십오 천 원','천오백 원','오만 원']),
 q(3, FILL, '이 음식은 ___ 맛있어요.', 'Esta comida está muy rica.', ['아주','안','못','다시']),
 q(3, FILL, '___ 옷을 샀어요.', 'Compré ropa nueva.', ['새','새로','새것','새다']),
 q(3, FILL, '___ 말해 주세요.', 'Hable despacio, por favor.', ['천천히','빨리','많이','자주']),
 # 4강 문장 성분
 q(4, ('책을 준 사람은 누구예요?', '¿Quién dio el libro?'), '동생이 언니에게 책을 줬어요.', '', ['동생','언니','친구']),
 q(4, ('무엇을 줬어요?', '¿Qué dio?'), '동생이 언니에게 꽃을 줬어요.', '', ['꽃','언니','동생']),
 q(4, ('문장을 만들면 맨 끝에 오는 말은?', 'Al formar la oración, ¿qué palabra va al final?'), '정말 · 파래요 · 하늘이', 'El cielo está muy azul.', ['파래요','하늘이','정말']),
 q(4, ('어디에서 하는지 알려 주는 말은?', '¿Qué parte dice dónde?'), '저는 학교에서 공부해요.', '', ['학교에서','저는','공부해요']),
 q(4, ('바른 문장은?', '¿Cuál es la oración correcta?'), '', 'Yo tomo café.', ['저는 커피를 마셔요.','저는 마셔요 커피를.','마셔요 커피를 저는.']),
 q(4, FILL, '누가 왔어요? — 친구___ 왔어요.', '¿Quién vino? — Vino mi amigo.', ['가','를','의','에']),
 # 5강 이어 쓰기 · 관형형
 q(5, FILL, '비가 ___ 우산을 써요.', 'Como llueve, uso paraguas.', ['와서','오고','오지만','오면']),
 q(5, FILL, '커피를 마시___ 책을 읽어요.', 'Tomo café y leo un libro.', ['고','서','지만','면']),
 q(5, FILL, '한국어는 어렵___ 재미있어요.', 'El coreano es difícil, pero divertido.', ['지만','고','아서','면']),
 q(5, FILL, '시간이 있으___ 같이 가요.', 'Si tienes tiempo, vamos juntos.', ['면','고','지만','서']),
 q(5, FILL, '제가 요즘 ___ 책이에요.', 'Es el libro que estoy leyendo.', ['읽는','읽은','읽을','읽고']),
 q(5, FILL, '___ 날씨를 안 좋아해요.', 'No me gusta el clima frío.', ['추운','춥은','춥는','추워']),
 # 6강 높임
 q(6, FILL, '할머니께서 ___.', 'La abuela duerme.', ['주무세요','자요','잡니다','자고']),
 q(6, FILL, '할아버지___ 신문을 읽으세요.', 'El abuelo lee el periódico.', ['께서','를','에게','의']),
 q(6, FILL, '선생님___ 선물을 드렸어요.', 'Le di un regalo a la maestra.', ['께','께서','를','의']),
 q(6, FILL, '어머니, 많이 ___.', 'Mamá, coma mucho.', ['드세요','먹어요','먹자','먹어']),
 q(6, ('이름의 높임말은?', 'Forma honorífica de 이름 (nombre)'), '', '', ['성함','연세','댁','말씀']),
 q(6, ('나이의 높임말은?', 'Forma honorífica de 나이 (edad)'), '', '', ['연세','성함','댁','진지']),
 # 7강 시제 · 부정
 q(7, FILL, '저는 고기를 ___ 먹어요.', 'No como carne.', ['안','못','아주','다']),
 q(7, FILL, '저는 수영을 ___ 해요.', 'No sé nadar.', ['못','안','잘','또']),
 q(7, FILL, '저는 커피를 마시지 ___.', 'No tomo café.', ['않아요','없어요','아니에요','말아요']),
 q(7, FILL, '저는 학생이 ___.', 'No soy estudiante.', ['아니에요','않아요','없어요','못해요']),
 q(7, FILL, '지금 비가 오___ 있어요.', 'Ahora está lloviendo.', ['고','서','면','지']),
 q(7, FILL, '어제 영화를 ___.', 'Ayer vi una película.', ['봤어요','볼 거예요','봐요','보고 싶어요']),
 # 8강 사동 · 피동
 q(8, FILL, '아기에게 밥을 ___.', 'Le doy de comer al bebé.', ['먹여요','먹혀요','먹어요','먹게요']),
 q(8, FILL, '바람 때문에 문이 ___.', 'Por el viento, la puerta se abrió.', ['열렸어요','열었어요','열혔어요','열이었어요']),
 q(8, FILL, '여기에서 산이 잘 ___.', 'Desde aquí se ve bien la montaña.', ['보여요','봐요','보게요','보아요']),
 q(8, FILL, '밖에서 소리가 ___.', 'Se oye un sonido afuera.', ['들려요','들어요','듣여요','들게요']),
 q(8, FILL, '아이에게 옷을 ___.', 'Le pongo la ropa al niño.', ['입혀요','입어요','입여요','입게요']),
 q(8, FILL, '제가 동생을 ___.', 'Hice llorar a mi hermanito.', ['울렸어요','울었어요','울혔어요','울이었어요']),
]

BANK = {'LH': LH, 'SS': SS, 'GE': GE}

if __name__ == '__main__':
    from collections import Counter
    for k, v in BANK.items():
        print(k, len(v), sorted(Counter(x['ch'] for x in v).items()))
        for x in v:
            assert len(set(x['opts'])) == len(x['opts']) >= 3, x
