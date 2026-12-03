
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
                        crentialsId: 'dockerHub',
                        usernameVariable: 'dockerhub-creds'
                        passwordVariable: 'dockerhubPass'
                        usernameVariable: 'dockerhubUser '
                        )
                ]) {
                    sh '''
                        echo "$TOKEN" | docker login -u "$USER" --password-stdin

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













































