-- ONLY IF V2.9.34 WAS APPLIED and none of the 30 lessons were edited afterwards.
BEGIN;
DO $guard$ DECLARE n integer; BEGIN
 SELECT count(*) INTO n FROM public.ew_pre_a1_backup_2934;
 IF n <> 30 THEN RAISE EXCEPTION 'Expected 30 backed-up rows, got %',n; END IF;
END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=100) IS DISTINCT FROM 6 THEN RAISE EXCEPTION 'Lesson 100 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=101) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 101 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=102) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 102 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=103) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 103 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=104) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 104 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=105) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 105 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=106) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 106 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=107) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 107 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=108) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 108 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=109) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 109 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=110) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 110 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=111) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 111 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=112) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 112 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=113) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 113 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=114) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 114 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=115) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 115 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=116) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 116 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=117) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 117 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=118) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 118 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=119) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 119 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=120) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 120 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=121) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 121 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=122) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 122 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=123) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 123 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=124) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 124 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=125) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 125 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=126) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 126 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=127) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 127 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=128) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 128 modified after update; stop'; END IF; END $guard$;
DO $guard$ BEGIN IF (SELECT version FROM public.ew_curriculum_v3 WHERE id=129) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'Lesson 129 modified after update; stop'; END IF; END $guard$;
UPDATE public.ew_curriculum_v3 c SET content=b.content, version=b.version
FROM public.ew_pre_a1_backup_2934 b WHERE c.id=b.id AND c.id BETWEEN 100 AND 129;
COMMIT;
