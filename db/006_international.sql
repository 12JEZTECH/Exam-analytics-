CREATE TABLE IF NOT EXISTS international_school_profiles (
 school_id uuid NOT NULL REFERENCES schools(id),
 country_code text NOT NULL CHECK(country_code ~ '^[A-Z]{2,3}$'),
 curriculum text NOT NULL CHECK(length(curriculum) BETWEEN 1 AND 120),
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(school_id,country_code,curriculum)
);
CREATE TABLE IF NOT EXISTS international_exam_profiles (
 school_id uuid NOT NULL,
 exam_id uuid NOT NULL,
 country_code text NOT NULL,
 curriculum text NOT NULL,
 PRIMARY KEY(school_id,exam_id),
 FOREIGN KEY(school_id,exam_id) REFERENCES exams(school_id,id),
 FOREIGN KEY(school_id,country_code,curriculum) REFERENCES international_school_profiles(school_id,country_code,curriculum)
);
