-- 원래 문구 그대로인 글과 안내만 다듬는다. 직접 고친 내용은 바꾸지 않는다.
UPDATE boards SET description='맨 위 글의 제목은 치과 이름이며, 전화번호와 주소, 안내가 홈페이지 전체에 표시됩니다.' WHERE slug='info' AND description='첫 번째 글의 제목은 치과 이름이며, 전화번호와 주소, 안내가 홈페이지 전체에 표시됩니다.';
UPDATE boards SET description='앞의 4개 글이 메인 화면의 치아 모형 1단계부터 4단계까지에 차례로 연결됩니다.' WHERE slug='stages' AND description='앞의 4개 글이 첫 화면의 치아 모형 1단계부터 4단계까지에 차례로 연결됩니다.';
UPDATE boards SET name='방문 순서' WHERE slug='steps' AND name='첫 방문 순서';
