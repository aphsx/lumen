# The images e2e/.lumen/lumen.yaml would build, under the names the compose files
# give them. CI builds from this instead of `docker compose build` so the build
# can start before `lumen init` has generated that compose file.

group "default" {
  targets = ["web", "migrate", "worker"]
}

target "_lumen" {
  context    = "."
  dockerfile = "docker/Dockerfile"
}

target "web" {
  inherits = ["_lumen"]
  target   = "web"
  tags     = ["lumen-e2e-web"]
}

target "migrate" {
  inherits = ["_lumen"]
  target   = "migrate"
  tags     = ["lumen-e2e-migrate"]
}

target "worker" {
  inherits = ["_lumen"]
  target   = "worker"
  tags     = ["lumen-e2e-worker"]
}
