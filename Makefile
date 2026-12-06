.PHONY: build verify verify-skills sync-skills test dev clean

build:
	node site/build.mjs

verify:
	node scripts/verify.mjs

verify-skills:
	node scripts/validate-skills.mjs

sync-skills:
	node scripts/sync-skill-adapters.mjs

test:
	node --test tests/skills.test.mjs

dev: build
	python3 -m http.server 8000 --bind 127.0.0.1 --directory site/dist

clean:
	rm -rf site/dist
