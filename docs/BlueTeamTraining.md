# Assignment 1: Someone looking around

## Scenario
EDR alert fired and cleared itself. 

## Your task
- Which commands and programs were run? Is there a theme?
- Is there a story to be told when linking individual events together?
- What was the actor interested in? The machine? Domain accounts? Privileged groups? Other machines? The network?
- Do the signs point at a human that is typing commands, or are we dealing with an automated process?
- What stage of intrusion is this? What do we expect to happen in a future stage?



# Assignment 2: Noisy logins

## Scenario

## Your task

# Assignment 3: Ticket harvest

## Scenario

## Your task

# Assignment 4: Staying power

## Scenario

## Your task

# Assignment 5: Reaching the crown jewels

## Scenario

## Your task


## Analysis

### MITRE ATT&CK

#### Query

```Splunk
index=* RuleName="technique_id=*"
| stats count as Aantal by RuleName
| sort - Aantal
```

| Technique | Name | Description | Hits
|-----------|-------------|-------------|------------:|
| T1003 | OS Credential Dumping | The actor is trying to extract account login and credential material. | 1469
| T1036 | Masquerading | The actor is trying to hide their activity by using a legitimate process name. | 214
| T1003.004 | LSA Secrets | Adversaries with SYSTEM access may attempt to access Local Security Authority (LSA) secrets. LSA secrets are stored in the registry at `HKEY_LOCAL_MACHINE\SECURITY\Policy\Secrets` | 32
| T1059.007 | JavaScript | Adversaries may abuse various implementations of JavaScript for execution. | 24
| T1053 | Scheduled Task/Job | Adversaries may abuse task scheduling functionality to facilitate initial or recurring execution of malicious code. Adversaries may abuse task scheduling functionality to facilitate initial or recurring execution of malicious code.  | 22
| T1197 | BITS Jobs | Adversaries may abuse BITS jobs to persistently execute code and perform various background tasks. File transfer tasks are implemented as BITS jobs, which contain a queue of one or more file operations. | 16
| T1047 | Windows Management Instrumentation | Adversaries may abuse Windows Management Instrumentation (WMI) to execute malicious commands and payloads. | 15
| T1574.001 | DLL | Adversaries may abuse dynamic-link library files (DLLs) in order to achieve persistence, escalate privileges, and evade defenses. | 15
| T1574.010 | Services File Permission Weakness | Adversaries may execute their own malicious payloads by hijacking the binaries used by services. If the original process and thread are running under a higher permissions level, then the replaced binary will also execute under higher-level permissions, which could include SYSTEM. | 12
| T1059.001 | PowerShell | Adversaries may abuse PowerShell commands and scripts for execution. | 8
| T1083 | File and Directory Discovery | Adversaries may enumerate files and directories or may search in specific locations of a host or network share for certain information within a file system. | 5
| T1546.011 | Application Shimming | Adversaries may establish persistence and/or elevate privileges by executing malicious content triggered by application shims. | 2
| T1547.001 | Registry Run Keys / Startup Folder | Adversaries may achieve persistence by adding a program to a startup folder or referencing it with a Registry run key. Adding an entry to the "run keys" in the Registry or startup folder will cause the program referenced to be executed when a user logs in. These programs will be executed under the context of the user and will have the account's associated permissions level. | 2