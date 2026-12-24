CREATE TABLE IF NOT EXISTS exam_submission_windows (
 school_id uuid NOT NULL, exam_id uuid NOT NULL, opens_at timestamptz NOT NULL, closes_at timestamptz NOT NULL,
 CHECK(closes_at>opens_at), PRIMARY KEY(school_id,exam_id),
 FOREIGN KEY(school_id,exam_id) REFERENCES exams(school_id,id)
);
CREATE TABLE IF NOT EXISTS exam_teacher_assignments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), school_id uuid NOT NULL, exam_id uuid NOT NULL,
 teacher_id uuid NOT NULL REFERENCES staff_accounts(id), subject_id uuid NOT NULL, level text NOT NULL, stream text NOT NULL,
 submitted_at timestamptz, UNIQUE(school_id,exam_id,subject_id,level,stream),
 FOREIGN KEY(school_id,exam_id) REFERENCES exams(school_id,id),
 FOREIGN KEY(school_id,subject_id) REFERENCES subjects(school_id,id)
);
