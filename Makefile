.PHONY: test check tutor tutor-dry status next diagnostic review present site all lab-01 lab-02 lab-03 lab-04 lab-05

PYTHON ?= python3

test:
	$(PYTHON) -m unittest discover -s labs -p 'test_*.py'
	$(PYTHON) -m unittest discover -s tutor/tests -p 'test_*.py'
	$(PYTHON) scripts/check_curriculum.py

check:
	$(PYTHON) scripts/check_curriculum.py

tutor:
	$(PYTHON) tutor/tutor.py session

tutor-dry:
	$(PYTHON) tutor/tutor.py session --dry-run

status:
	$(PYTHON) tutor/tutor.py status

next:
	$(PYTHON) tutor/tutor.py next

diagnostic:
	$(PYTHON) tutor/tutor.py diagnostic

review:
	$(PYTHON) tutor/tutor.py review

present:
	@echo "Opening deck at http://127.0.0.1:4173"
	$(PYTHON) -m http.server 4173 --bind 127.0.0.1 --directory presentation

site:
	@echo "Opening site at http://127.0.0.1:4174"
	$(PYTHON) -m http.server 4174 --bind 127.0.0.1 --directory site

all: lab-01 lab-02 lab-03 lab-04 lab-05

lab-01:
	$(PYTHON) labs/01-tail-latency/cmd/main.py

lab-02:
	$(PYTHON) labs/02-kv-cache/cmd/main.py

lab-03:
	$(PYTHON) labs/03-tokenizer/cmd/main.py

lab-04:
	$(PYTHON) labs/04-retrieval-eval/cmd/main.py

lab-05:
	$(PYTHON) labs/05-gradient-check/cmd/main.py
