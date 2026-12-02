@ECHO OFF
SETLOCAL

SET WRAPPER_DIR=%~dp0
SET WRAPPER_JAR=%WRAPPER_DIR%.mvn\wrapper\maven-wrapper.jar
SET WRAPPER_PROPS=%WRAPPER_DIR%.mvn\wrapper\maven-wrapper.properties

IF NOT EXIST "%WRAPPER_JAR%" (
  echo Maven wrapper jar not found. Please run this on a machine with internet
  echo access, or install Maven directly and use "mvn" instead of "mvnw.cmd".
  EXIT /B 1
)

IF DEFINED JAVA_HOME (
  SET JAVA_EXE=%JAVA_HOME%\bin\java.exe
) ELSE (
  SET JAVA_EXE=java
)

"%JAVA_EXE%" -Dmaven.multiModuleProjectDirectory="%WRAPPER_DIR%" -cp "%WRAPPER_JAR%" org.apache.maven.wrapper.MavenWrapperMain %*

ENDLOCAL
