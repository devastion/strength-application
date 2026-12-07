pipeline {
  agent none
  options {
    disableConcurrentBuilds()
    timestamps()
    timeout(time: 60, unit: 'MINUTES')
  }
  stages {
    stage('Deploy') {
      when {
        beforeAgent true
        branch 'main'
      }
      agent { label 'ci-release' }
      steps {
        withCredentials([usernamePassword(credentialsId: 'ghcr-publish', usernameVariable: 'GHCR_USER', passwordVariable: 'GHCR_TOKEN')]) {
          sh 'ci-deploy-container --file dockerfiles/prod.dockerfile --test-image scripts/test-image strength-application'
        }
      }
      post {
        always { cleanWs() }
      }
    }
  }
}
