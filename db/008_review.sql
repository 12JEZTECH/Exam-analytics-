CREATE TABLE IF NOT EXISTS exam_submission_reviews (
 allocation_id uuid PRIMARY KEY REFERENCES exam_teacher_assignments(id),
 reviewer_id uuid NOT NULL REFERENCES staff_accounts(id),
 decision text NOT NULL CHECK(decision IN ('APPROVED','RETURNED')),
 remarks text NOT NULL DEFAULT '',
 reviewed_at timestamptz NOT NULL DEFAULT now()
);
