
pipeline {
    agent any

    stages {

        stage('GitHub Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Docker Build') {
            steps {
                sh '''
                    echo "Checking Jenkins Workspace"
                    pwd
                    ls -la
                    ls -la backend
                    ls -la frontend

                    docker build -t subhan1212/chatapp-backend:latest \
                    -f backend/dockerfile ./backend

                    docker build -t subhan1212/chatapp-frontend:latest \
                    -f frontend/dockerfile ./frontend
                '''
            }
        }

        stage('Docker Hub Push') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerHub',
                        usernameVariable: 'dockerhubUser',
                        passwordVariable: 'dockerhubPass'
                    )
                ]) {
                    sh '''
                        echo "$dockerhubPass" | docker login \
                        -u "$dockerhubUser" --password-stdin

                        docker push subhan1212/chatapp-backend:latest

                        docker push subhan1212/chatapp-frontend:latest

                        docker logout
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'Build and Push Successful!'
        }

        failure {
            echo 'Pipeline Failed!'
        }
    }
}










































