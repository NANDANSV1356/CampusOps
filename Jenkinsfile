// CampusOps CI/CD pipeline for a Windows Jenkins agent.
// GitHub webhook triggers this pipeline on every push to main.
// Credentials are read from the Jenkins credentials store, never from code.

pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    parameters {
        booleanParam(
            name: 'BUILD_DOCKER',
            defaultValue: true,
            description: 'Build the Docker image'
        )

        booleanParam(
            name: 'PUSH_TO_DOCKERHUB',
            defaultValue: true,
            description: 'Push the image to Docker Hub'
        )

        string(
            name: 'DOCKERHUB_IMAGE',
            defaultValue: 'nagasiri06/campusops',
            description: 'Docker Hub repository'
        )

        booleanParam(
            name: 'DEPLOY_TO_KUBERNETES',
            defaultValue: false,
            description: 'Apply the Kubernetes manifests'
        )

        booleanParam(
            name: 'RUN_SELENIUM',
            defaultValue: false,
            description: 'Run the Selenium browser test'
        )
    }

    triggers {
        githubPush()
    }

    environment {
        IMAGE_TAG = "campusops:${env.BUILD_NUMBER}"
        DOCKER_EXE = 'D:\\Docker\\App\\resources\\bin\\docker.exe'
        KUBECTL_EXE = 'D:\\Docker\\App\\resources\\bin\\kubectl.exe'
        KUBECONFIG = 'C:\\Users\\mahal\\.kube\\config'
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Maven Validate') {
            steps {
                bat 'mvn -B validate'
            }
        }

        stage('Unit Tests') {
            steps {
                bat 'mvn -B clean test'
            }
            post {
                always {
                    junit 'target/surefire-reports/*.xml'
                }
            }
        }

        stage('SonarQube Analysis') {
            steps {
                withSonarQubeEnv('SonarQube') {
                    bat '''
                        mvn -B sonar:sonar ^
                        -Dsonar.projectKey=CampusOps ^
                        -Dsonar.qualitygate.wait=true ^
                        -Dsonar.qualitygate.timeout=300
                    '''
                }
            }
        }

        stage('Docker Build') {
            when {
                expression {
                    params.BUILD_DOCKER
                }
            }
            steps {
                bat '''
                    "%DOCKER_EXE%" build -t %IMAGE_TAG% .
                    "%DOCKER_EXE%" tag %IMAGE_TAG% campusops:latest
                '''
            }
        }

        stage('Docker Hub Push') {
            when {
                expression {
                    params.PUSH_TO_DOCKERHUB
                }
            }
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-cred',
                        usernameVariable: 'DOCKER_USER',
                        passwordVariable: 'DOCKER_PASS'
                    )
                ]) {
                    bat '''
                        echo %DOCKER_PASS%| "%DOCKER_EXE%" login -u "%DOCKER_USER%" --password-stdin
                    '''

                    bat '''
                        "%DOCKER_EXE%" tag campusops:latest %DOCKERHUB_IMAGE%:latest
                    '''

                    bat '''
                        "%DOCKER_EXE%" push %DOCKERHUB_IMAGE%:latest
                    '''

                    bat '''
                        "%DOCKER_EXE%" logout
                    '''
                }
            }
        }

        stage('Kubernetes Deploy') {
            when {
                expression {
                    params.DEPLOY_TO_KUBERNETES
                }
            }
            steps {
                bat '"%KUBECTL_EXE%" --context docker-desktop apply -f Kubernetes/deployment.yaml'
                bat '"%KUBECTL_EXE%" --context docker-desktop apply -f Kubernetes/service.yaml'
                bat '"%KUBECTL_EXE%" --context docker-desktop rollout status deployment/campusops --timeout=120s'
                bat '"%KUBECTL_EXE%" --context docker-desktop get pods'
            }
        }

        stage('Selenium Test') {
            when {
                expression {
                    params.RUN_SELENIUM
                }
            }
            steps {
                bat '"%DOCKER_EXE%" rm -f campusops-selenium || exit /b 0'
                bat '"%DOCKER_EXE%" run -d --name campusops-selenium -p 8081:8080 campusops:latest'
                bat 'ping -n 11 127.0.0.1 > nul'
                bat 'mvn -B test -Dgroups=selenium -Dselenium.excludedGroups=disabled -Dcampusops.baseUrl=http://localhost:8081'
            }
            post {
                always {
                    bat '"%DOCKER_EXE%" rm -f campusops-selenium'
                }
            }
        }
    }

    post {
        success {
            echo "CampusOps build ${env.BUILD_NUMBER} succeeded."
        }

        failure {
            echo "CampusOps build ${env.BUILD_NUMBER} failed. Check the stage log above."
        }
    }
}
