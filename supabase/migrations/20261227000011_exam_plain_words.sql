-- 2026-12-27 사장님 "응 다 적용": 시험에서 문법 용어 이름을 묻지 않고 뜻을 물음, 틀리거나 답이 둘인 보기 2개 고침 (content/exam/bank_v2.py와 같음)
update public.exam_questions q set ask_ko = v.ask_ko, ask_es = v.ask_es, stem = v.stem, hint = v.hint, opts = v.opts
from (values
 ('v2-GE-08', '어떤지 말하는 단어는?', '¿Qué palabra describe cómo es algo?', '', '', array['예쁘다','먹다','가다','읽다']::text[]),
 ('v2-GE-09', '하는 일을 말하는 단어는?', '¿Qué palabra expresa una acción?', '', '', array['마시다','크다','춥다','좋다']::text[]),
 ('v2-GE-21', '책을 준 사람은 누구예요?', '¿Quién dio el libro?', '동생이 언니에게 책을 줬어요.', '', array['동생','언니','친구']::text[]),
 ('v2-GE-22', '무엇을 줬어요?', '¿Qué dio?', '동생이 언니에게 꽃을 줬어요.', '', array['꽃','언니','동생']::text[]),
 ('v2-GE-23', '문장을 만들면 맨 끝에 오는 말은?', 'Al formar la oración, ¿qué palabra va al final?', '정말 · 파래요 · 하늘이', 'El cielo está muy azul.', array['파래요','하늘이','정말']::text[]),
 ('v2-SS-11', '빈칸에 알맞은 것은?', '¿Qué va en el hueco?', '저는 도서관___ 가요.', 'Voy a la biblioteca.', array['에','에서','의','이']::text[]),
 ('v2-SS-19', '빈칸에 알맞은 것은?', '¿Qué va en el hueco?', '생일이 ___예요?', '¿Cuándo es tu cumpleaños?', array['언제','어디','누구','뭐']::text[])
) as v(id, ask_ko, ask_es, stem, hint, opts)
where q.id = v.id;
