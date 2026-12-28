CREATE INDEX idx_public_posts_order ON posts(board,display_order,id) WHERE deleted_at IS NULL AND approval_status='approved' AND visibility='public';
CREATE INDEX idx_consultation_recent ON form_submissions(form_id,created_at DESC,id,status);
UPDATE site_settings SET setting_value='["dashboard","users","posts","media","settings","modules","audit","forms"]' WHERE setting_key='enabled_modules';
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('info','기본 정보','첫 번째 글의 제목은 치과 이름이며, 전화번호와 주소, 안내가 홈페이지 전체에 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('info-phone','info','phone','전화번호','text',1,'[]','','02-000-0000',0,unixepoch()*1000,unixepoch()*1000),
 ('info-address','info','address','주소','text',1,'[]','','',1,unixepoch()*1000,unixepoch()*1000),
 ('info-hours','info','hours','진료시간 안내','text',0,'[]','','',2,unixepoch()*1000,unixepoch()*1000),
 ('info-notice','info','notice','오시는 길 안내','textarea',0,'[]','한 줄에 하나씩 적습니다.','',3,unixepoch()*1000,unixepoch()*1000),
 ('info-business','info','business','사업자 정보','text',0,'[]','','사업자등록번호 000-00-00000',4,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('info','info-1','조립치과','','<p>조립치과</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('info-1','info-phone','02-000-0000'),
 ('info-1','info-address','서울특별시 마포구 조립로 12, 3층'),
 ('info-1','info-hours','점심시간은 오후 1시부터 2시까지입니다. 토요일은 점심시간 없이 진료합니다.'),
 ('info-1','info-notice','승강기가 3층 치과 앞에 섭니다
건물 뒤편에 두 시간까지 무료로 주차할 수 있습니다'),
 ('info-1','info-business','사업자등록번호 000-00-00000'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='info' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('stages','충치 단계','앞의 4개 글이 첫 화면의 치아 모형 1단계부터 4단계까지에 차례로 연결됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('stages-feel','stages','feel','느껴지는 증상','text',1,'[]','','',0,unixepoch()*1000,unixepoch()*1000),
 ('stages-treat','stages','treat','치료 방법','text',1,'[]','','',1,unixepoch()*1000,unixepoch()*1000),
 ('stages-visits','stages','visits','방문 횟수','text',0,'[]','','1번',2,unixepoch()*1000,unixepoch()*1000),
 ('stages-price','stages','price','비용','text',0,'[]','','80,000원부터',3,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('stages','stages-1','겉면에 생긴 충치','단단한 겉면에만 머문 상태입니다. 썩은 곳만 조금 덜어 내고 이와 같은 색으로 메웁니다.','<p>단단한 겉면에만 머문 상태입니다. 썩은 곳만 조금 덜어 내고 이와 같은 색으로 메웁니다.</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('stages','stages-2','속으로 번진 충치','겉면 아래 부드러운 층까지 번졌습니다. 본을 떠서 만든 조각을 꼭 맞게 끼웁니다.','<p>겉면 아래 부드러운 층까지 번졌습니다. 본을 떠서 만든 조각을 꼭 맞게 끼웁니다.</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('stages','stages-3','신경까지 간 충치','신경이 있는 곳까지 닿았습니다. 신경관을 깨끗이 비우고 채운 뒤 이 전체를 씌웁니다.','<p>신경이 있는 곳까지 닿았습니다. 신경관을 깨끗이 비우고 채운 뒤 이 전체를 씌웁니다.</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('stages','stages-4','뿌리만 남은 이','씹는 부분이 무너져 이를 살리기 어렵습니다. 뼈에 새 뿌리를 심고 그 위에 이를 올립니다.','<p>씹는 부분이 무너져 이를 살리기 어렵습니다. 뼈에 새 뿌리를 심고 그 위에 이를 올립니다.</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('stages-1','stages-feel','아프지 않습니다. 검은 점이나 선이 보입니다'),
 ('stages-1','stages-treat','레진으로 메우기'),
 ('stages-1','stages-visits','1번'),
 ('stages-1','stages-price','80,000원부터'),
 ('stages-2','stages-feel','찬물이 닿으면 시리고 단 음식에 찌릿합니다'),
 ('stages-2','stages-treat','인레이 끼우기'),
 ('stages-2','stages-visits','2번'),
 ('stages-2','stages-price','250,000원부터'),
 ('stages-3','stages-feel','가만히 있어도 욱신거리고 밤에 더 아픕니다'),
 ('stages-3','stages-treat','신경 치료 후 크라운'),
 ('stages-3','stages-visits','4번 안팎'),
 ('stages-3','stages-price','500,000원부터'),
 ('stages-4','stages-feel','씹을 수 없고 잇몸이 자주 붓습니다'),
 ('stages-4','stages-treat','이를 뺀 뒤 임플란트'),
 ('stages-4','stages-visits','4~6개월'),
 ('stages-4','stages-price','1,100,000원부터'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='stages' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('promises','덜 아프게','제목과 요약이 순서대로 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('promises','promises-1','왼손을 드시면 바로 멈춥니다','치료 중에 아프거나 숨이 차면 손만 들어 주세요. 쉬었다가 준비되셨을 때 다시 시작합니다.','<p>치료 중에 아프거나 숨이 차면 손만 들어 주세요. 쉬었다가 준비되셨을 때 다시 시작합니다.</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('promises','promises-2','바르는 마취를 먼저 합니다','잇몸에 바르는 마취가 든 다음, 약을 체온만큼 데워 천천히 넣습니다.','<p>잇몸에 바르는 마취가 든 다음, 약을 체온만큼 데워 천천히 넣습니다.</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('promises','promises-3','무엇을 하는지 먼저 말씀드립니다','소리가 나기 전, 물이 나오기 전에 지금 할 일을 짧게 알려 드립니다.','<p>소리가 나기 전, 물이 나오기 전에 지금 할 일을 짧게 알려 드립니다.</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('promises','promises-4','오늘 할 치료만 합니다','급하지 않은 치료는 사진을 보며 설명해 드리고, 언제 할지는 함께 정합니다.','<p>급하지 않은 치료는 사진을 보며 설명해 드리고, 언제 할지는 함께 정합니다.</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000);
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('steps','첫 방문 순서','제목과 요약이 걸리는 시간과 함께 순서대로 표시됩니다. 시간에 맞춰 칸의 너비가 정해집니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('steps-minutes','steps','minutes','걸리는 시간(분)','number',1,'[]','','10',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('steps','steps-1','문진표','드시는 약과 불편한 곳을 적습니다.','<p>드시는 약과 불편한 곳을 적습니다.</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('steps','steps-2','사진 찍기','엑스레이와 입안 사진을 찍습니다.','<p>엑스레이와 입안 사진을 찍습니다.</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('steps','steps-3','원장 상담','사진을 함께 보며 상태를 설명합니다.','<p>사진을 함께 보며 상태를 설명합니다.</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('steps','steps-4','치료 또는 스케일링','원하시면 그날 바로 시작합니다.','<p>원하시면 그날 바로 시작합니다.</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('steps-1','steps-minutes','5'),
 ('steps-2','steps-minutes','10'),
 ('steps-3','steps-minutes','15'),
 ('steps-4','steps-minutes','20'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='steps' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('costs','비용','제목은 치료 이름, 요약은 조건, 금액과 방문 횟수는 오른쪽에 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('costs-price','costs','price','금액','text',1,'[]','','80,000원부터',0,unixepoch()*1000,unixepoch()*1000),
 ('costs-visits','costs','visits','방문 횟수','text',0,'[]','','1번',1,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('costs','costs-1','검진과 상담','엑스레이 포함, 건강보험 적용','<p>엑스레이 포함, 건강보험 적용</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('costs','costs-2','스케일링','만 19세 이상, 한 해 한 번 건강보험 적용','<p>만 19세 이상, 한 해 한 번 건강보험 적용</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('costs','costs-3','사랑니 빼기','건강보험 적용, 난 방향에 따라 달라짐','<p>건강보험 적용, 난 방향에 따라 달라짐</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('costs','costs-4','레진','한 면 기준','<p>한 면 기준</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('costs','costs-5','인레이','세라믹 기준','<p>세라믹 기준</p>',4,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('costs','costs-6','크라운','지르코니아 기준','<p>지르코니아 기준</p>',5,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('costs','costs-7','임플란트','한 개 기준, 뼈 이식은 따로','<p>한 개 기준, 뼈 이식은 따로</p>',6,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('costs-1','costs-price','15,000원 안팎'),
 ('costs-1','costs-visits','1번'),
 ('costs-2','costs-price','18,000원 안팎'),
 ('costs-2','costs-visits','1번'),
 ('costs-3','costs-price','30,000원부터'),
 ('costs-3','costs-visits','1~2번'),
 ('costs-4','costs-price','80,000원부터'),
 ('costs-4','costs-visits','1번'),
 ('costs-5','costs-price','250,000원부터'),
 ('costs-5','costs-visits','2번'),
 ('costs-6','costs-price','450,000원부터'),
 ('costs-6','costs-visits','2~3번'),
 ('costs-7','costs-price','1,100,000원부터'),
 ('costs-7','costs-visits','4~6개월'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='costs' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('hours','진료시간','요일마다 글 하나를 사용합니다. 시작과 끝을 비우면 쉬는 날로 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('hours-open','hours','open','시작','text',0,'[]','','9:30',0,unixepoch()*1000,unixepoch()*1000),
 ('hours-close','hours','close','끝','text',0,'[]','','18:30',1,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('hours','hours-1','월요일','','<p>월요일</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('hours','hours-2','화요일','','<p>화요일</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('hours','hours-3','수요일','','<p>수요일</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('hours','hours-4','목요일','','<p>목요일</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('hours','hours-5','금요일','','<p>금요일</p>',4,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('hours','hours-6','토요일','','<p>토요일</p>',5,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('hours','hours-7','일요일','','<p>일요일</p>',6,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('hours-1','hours-open','10:00'),
 ('hours-1','hours-close','19:00'),
 ('hours-2','hours-open','10:00'),
 ('hours-2','hours-close','19:00'),
 ('hours-3','hours-open','10:00'),
 ('hours-3','hours-close','21:00'),
 ('hours-4','hours-open','10:00'),
 ('hours-4','hours-close','19:00'),
 ('hours-5','hours-open','10:00'),
 ('hours-5','hours-close','19:00'),
 ('hours-6','hours-open','9:30'),
 ('hours-6','hours-close','14:00'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='hours' AND p.slug=v.slug;
INSERT INTO forms(id,slug,title,description,kind,fields_json,consent_text,enabled,created_at,updated_at) VALUES('consultation','consultation','진료 예약 신청','신청을 보내시면 치과에서 전화로 시각을 정해 드립니다.','consultation','[{"key":"concern","label":"어떤 일로 오시나요","type":"select","required":true,"options":["이가 아프거나 시려요","검진과 스케일링","치료받은 곳이 불편해요","사랑니","임플란트 상담","그 밖의 상담"]},{"key":"fear","label":"치과가 무서우신가요","type":"select","required":false,"options":["괜찮습니다","조금 무섭습니다","많이 무섭습니다"]},{"key":"day","label":"원하는 요일","type":"select","required":true,"options":["월","화","수","목","금","토"]},{"key":"half","label":"원하는 시간","type":"select","required":true,"options":["오전","오후","저녁"]},{"key":"name","label":"이름","type":"text","required":true},{"key":"phone","label":"전화번호","type":"tel","required":true},{"key":"message","label":"미리 알려 주실 내용","type":"textarea","required":false}]','이름, 전화번호, 불편한 곳을 포함한 신청 내용을 진료 예약 안내에 사용하는 데 동의합니다.',1,unixepoch()*1000,unixepoch()*1000);
