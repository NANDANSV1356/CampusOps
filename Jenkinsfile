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
        SE_CACHE_PATH = 'D:\\selenium-cache'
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
