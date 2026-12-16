# CampusOps — Team Contributions and Screenshot Checklist

Each member runs their own part and captures their own screenshots for the report.
Never screenshot a password, token or credential value.

## Kartik Chimmagol — 4VV24CI072
Git/GitHub workflow, branches, pull requests, Maven and JUnit testing.

- [ ] GitHub repository home page showing the project files
- [ ] A feature branch and its pull request page
- [ ] Pull request merged into `main`
- [ ] `mvn test` output showing Tests run: 4, Failures: 0 and BUILD SUCCESS
- [ ] Viva line: branch → pull request → review → merge keeps `main` stable; Maven compiles, tests and packages in one lifecycle.

## Nandan S V — 4VV24CI114
Lost-and-found web interface and Selenium functional testing.

- [ ] Portal home page with statistics and report form
- [ ] A new lost report submitted and the possible-match message
- [ ] Search for "wallet" showing filtered results
- [ ] Correct secret answer verifying a claim and revealing the contact
- [ ] Selenium test run output showing the browser test passed
- [ ] Viva line: Selenium WebDriver automates a real browser, so it tests what the user actually sees.

## Nagasiri Mourya K N — 4VV24CI111
Docker image, Docker Hub and Kubernetes deployment/scaling.

- [ ] `docker build` finishing successfully
- [ ] `docker images` showing the campusops image
- [ ] Portal running from the container at localhost:8080
- [ ] Docker Hub repository page after push
- [ ] `kubectl get pods` showing 2 running pods, then 3 after scaling
- [ ] Viva line: the same image runs everywhere; Kubernetes keeps the required number of pods alive and replaces failed ones.

## Mahalakshmi M — 4VV24CI094
Jenkins pipeline and SonarQube Quality Gate.

- [ ] Jenkins job configuration showing Pipeline script from SCM and the GitHub hook trigger
- [ ] Pipeline stage view with all stages green
- [ ] A push to GitHub automatically starting a new build
- [ ] SonarQube dashboard for the campusops project
- [ ] Quality Gate passed result
- [ ] Viva line: if tests fail or the Quality Gate fails, the pipeline stops before Docker, so broken code is never deployed.

## Demo order for presentation

1. Push a small change to GitHub — Jenkins build starts automatically.
2. Show Maven tests passing and the SonarQube Quality Gate.
3. Show the Docker image built by the pipeline.
4. Open the portal, report a lost wallet, show the automatic match.
5. Verify the claim with the secret answer and mark it Returned.
6. Show Kubernetes pods and scale from 2 to 3.
