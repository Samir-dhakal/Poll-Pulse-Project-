@ECHO OFF
IF EXIST "%~dp0mvnw.cmd" (
  CALL "%~dp0mvnw.cmd" %*
) ELSE (
  mvn %*
)


