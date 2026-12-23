pipeline {
  agent none
  options {
    disableConcurrentBuilds()
    timestamps()
    timeout(time: 60, unit: 'MINUTES')
  }
  stages {
    stage('Legacy deployment disabled') {
      when {
        beforeAgent true
        expression { false }
      }
      agent { label 'ci-release' }
      steps {
        echo 'Use the GitHub Actions Nix static-image workflow for releases.'
      }
    }
  }
}
