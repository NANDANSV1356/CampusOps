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
            defaultValue: false,
            description: 'Push the image to Docker Hub'
        )

        string(
            name: 'DOCKERHUB_IMAGE',
            defaultValue: 'campusops',
            description: 'Docker Hub repository, example: yourusername/campusops'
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

        stage('Quality Gate') {
            steps {
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        stage('Docker Build') {
            when {
                expression { params.BUILD_DOCKER }
            }
            steps {
                bat '"D:\\Docker\\App\\resources\\bin\\docker.exe" build -t campusops:latest .'
            }
        }

        stage('Docker Hub Push') {
            when {
                expression { params.PUSH_TO_DOCKERHUB }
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
                        echo %DOCKER_PASS% | "D:\\Docker\\App\\resources\\bin\\docker.exe" login -u %DOCKER_USER% --password-stdin
                    '''

                    bat '"D:\\Docker\\App\\resources\\bin\\docker.exe" tag campusops:latest %DOCKERHUB_IMAGE%:latest'

                    bat '"D:\\Docker\\App\\resources\\bin\\docker.exe" push %DOCKERHUB_IMAGE%:latest'

                    bat '"D:\\Docker\\App\\resources\\bin\\docker.exe" logout'
                }
            }
        }

        stage('Kubernetes Deploy') {
            when {
                expression { params.DEPLOY_TO_KUBERNETES }
            }
            steps {
                bat 'kubectl apply -f Kubernetes/deployment.yaml'
                bat 'kubectl apply -f Kubernetes/service.yaml'
                bat 'kubectl rollout status deployment/campusops --timeout=120s'
            }
        }

        stage('Selenium Test') {
            when {
                expression { params.RUN_SELENIUM }
            }
            steps {
                bat 'mvn -B test -Dgroups=selenium -Dselenium.excludedGroups=disabled'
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

