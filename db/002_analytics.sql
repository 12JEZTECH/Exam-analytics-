-- Ranking views: ties share rank; incomplete subject counts remain visible.
CREATE OR REPLACE VIEW ranked_exam_results AS
SELECT r.*,l.level,l.stream,l.name,l.admission,
RANK() OVER(PARTITION BY r.school_id,r.exam_id,l.level ORDER BY r.mean_percent DESC) AS level_position,
RANK() OVER(PARTITION BY r.school_id,r.exam_id,l.level,l.stream ORDER BY r.mean_percent DESC) AS stream_position
FROM exam_results r JOIN learners l ON l.school_id=r.school_id AND l.id=r.learner_id;
CREATE OR REPLACE VIEW subject_results AS
SELECT school_id,exam_id,subject_id,count(*) assessed,round(avg(score/maximum*100),2) mean_percent
FROM marks GROUP BY school_id,exam_id,subject_id;
CREATE OR REPLACE VIEW class_results AS
SELECT school_id,exam_id,level,stream,count(*) assessed,round(avg(mean_percent),2) mean_percent
FROM ranked_exam_results GROUP BY school_id,exam_id,level,stream;