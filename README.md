# CampusOps — Smart Campus Lost-and-Found Portal

**DevOps Laboratory ABA (BCIDO506)**
**Title:** Design and Implementation of a Secure Multi-Stage CI/CD Pipeline for a Smart Campus Lost-and-Found Portal

## Team

| Member | USN | Contribution |
|---|---|---|
| Kartik Chimmagol | 4VV24CI072 | Git/GitHub workflow, branches, pull requests, Maven and JUnit testing |
| Mahalakshmi M | 4VV24CI094 | Jenkins pipeline and SonarQube Quality Gate |
| Nagasiri Mourya K N | 4VV24CI111 | Docker image, Docker Hub and Kubernetes deployment/scaling |
| Nandan S V | 4VV24CI114 | Lost-and-found web interface and Selenium functional testing |

## What the portal does

- Report a lost or found item with category, location, date and description.
- Automatic match suggestions using a 0–100 score: category 40, location 25, date proximity 15, keyword overlap 20.
- Ownership verification through a secret question. Contact details stay hidden until verification succeeds.
- Status tracking: Reported → Verified → Returned.
- Demo data is stored only in the browser (`localStorage`). This is a prototype; a production version needs a server and database, with salted password hashing for secret answers.

## Pipeline

GitHub → Jenkins → Maven + JUnit Tests → SonarQube Quality Gate → Docker Image → Docker Hub → Kubernetes Deployment → Selenium Test

Experiments covered: 1, 2, 3, 4, 5, 6, 8, 9 and 11.

## Open in Eclipse as a Maven project

This project already follows the Eclipse Maven layout (`pom.xml`, `src/main/java`, `src/test/java`, `.project`, `.classpath`), so do not create a separate empty project and copy files into it.

1. Extract the zip.
2. In Eclipse: **File → Import → Maven → Existing Maven Projects → Next**.
3. Browse to the extracted `CampusOps-DevOps-ABA` folder and click **Finish**.
4. Wait for Eclipse to download the Maven dependencies. The project appears as `campusops`.
5. Right-click the project → **Run As → Maven test**. Expected: `Tests run: 4, Failures: 0` and `BUILD SUCCESS`.

If Eclipse shows a JRE error, set the project JRE to Java 17 or higher: right-click project → **Properties → Java Build Path → Libraries**.

## Run the portal

Run it with Docker (recommended, same image Jenkins builds):

```powershell
docker build -t campusops:latest .
docker run -d --name campusops -p 8080:8080 campusops:latest
```

Then open `http://localhost:8080`. Stop and remove the container with `docker rm -f campusops`.

Quick local preview without Docker, from inside the project folder:

```powershell
py -m http.server 8080 --directory src/main/webapp
```

Then open `http://localhost:8080` and press Ctrl+C in the terminal to stop.

## Run the tests

Java unit tests (Maven):

```powershell
mvn test
```

Expected: `Tests run: 4, Failures: 0, Errors: 0` and `BUILD SUCCESS`. The Selenium browser test is excluded from this run.

JavaScript logic tests (Node):

```powershell
node --test tests/logic.test.js
```

Expected: 5 tests pass.

Selenium browser test (Experiment 6): start the portal first with Docker, keep it running, then in a terminal inside the project folder run:

```powershell
mvn test -Dgroups=selenium -Dselenium.excludedGroups=disabled
```

## Docker (Experiments 4 and 11)

Build and run:

```powershell
docker build -t campusops:latest .
docker run -d --name campusops -p 8080:8080 campusops:latest
```

Open `http://localhost:8080`. Stop and remove with `docker rm -f campusops`.

Push to Docker Hub — replace `yourusername` with your own Docker Hub username:

```powershell
docker login
docker tag campusops:latest yourusername/campusops:latest
docker push yourusername/campusops:latest
```

Never put a Docker Hub password or token in code, the Jenkinsfile, screenshots or the report. Jenkins reads it from the credentials store (`dockerhub-cred`).

## Kubernetes (Experiment 5)

With Kubernetes enabled in Docker Desktop and the `campusops:latest` image built locally:

```powershell
kubectl apply -f Kubernetes/deployment.yaml
kubectl apply -f Kubernetes/service.yaml
kubectl get pods
kubectl scale deployment campusops --replicas=3
```

Open `http://localhost:30080`. Delete with `kubectl delete -f Kubernetes/service.yaml` and `kubectl delete -f Kubernetes/deployment.yaml`.

## Jenkins and SonarQube (Experiments 8 and 9)

1. Create a Pipeline job with **Pipeline script from SCM**, Git, branch `*/main`, Script Path `Jenkinsfile`.
2. Tick **GitHub hook trigger for GITScm polling** and add the GitHub webhook pointing to your Jenkins `/github-webhook/` URL.
3. **First build:** just click **Build Now**. `RUN_SONAR` is off by default, so build #1 runs Checkout, Maven tests and Docker build and should go green. Jenkins only shows **Build with Parameters** after that first build.
4. Then configure the SonarQube server in Jenkins named `SonarQube-Local` with its token stored as a Secret-text credential, and in SonarQube add a webhook to `http://<your-jenkins>/sonarqube-webhook/` — without that webhook the Quality Gate stage waits and times out. After that, use **Build with Parameters** and tick `RUN_SONAR` for the SonarQube + Quality Gate screenshot.
5. For Docker Hub push, add a Username-with-password credential with ID `dockerhub-cred`, then run the job with `PUSH_TO_DOCKERHUB` ticked and `DOCKERHUB_IMAGE` set to your repository.
6. `DEPLOY_TO_KUBERNETES` and `RUN_SELENIUM` are off by default; tick them only when the cluster and the running portal are ready.

The Quality Gate stage stops the pipeline if SonarQube rejects the code, so a bad build never reaches Docker.

## Project structure

```text
CampusOps-DevOps-ABA/
  pom.xml                    Maven build, JUnit, Selenium, SonarQube plugin
  Jenkinsfile                CI/CD pipeline
  Dockerfile                 Maven build stage + Tomcat runtime stage
  sonar-project.properties   SonarQube project settings
  Kubernetes/                       Kubernetes Deployment and Service
  src/main/webapp/           Portal pages, styles and JavaScript
  src/main/java/             Java match-scoring engine
  src/test/java/             JUnit tests and Selenium browser test
  tests/logic.test.js        JavaScript logic tests
  TEAM_CONTRIBUTIONS.md      Who does what, with screenshot checklist
```
