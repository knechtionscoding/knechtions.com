---
title: "Goal Based Development"
description: "Making Software Development Engineering"
date: "2026-12-08"
categories:
    - "Discussion"
    - "AI"
    - "LLM"
    - "SDLC"
keywords:
    - "AI"
    - "LLM"
    - "Kelos"
---

## Introduction

About 5 months ago I started working on an article called top ten most useful agents. One of those agents "Bad Pattern Agents". Its goal was to migrate us off old bad patterns in the repo. It was written by my colleague Adam Weidner originally and then started to be used for a variety of internal things at Anomalo.

We saw immediate success with this class of agents. We were able to migrate from old django patterns, improve the speed of api endpoints, re-classify errors as either User Errors for end user remediation or product/platform errors so we could solve them, or find N+1 queries in our database. 

After discussion with Adam, he said, while it was useful to write the code and ship the PR, he still had to manually manage the PR through the lifecycle and actually verify the code did what it was meant to in production. It would be really useful if we could work towards the process of verification and validation being automatic.

## Gravity Goals

Thus spawned the idea of Gravity Goals (note: Gravity is what we call the platform built on [Kelos](https://github.com/kelos-dev/kelos/)). Gravity goals came as a set of agents. Each usable individually, but together greater than the sum of their parts.

Note: There is example code in [Goal Agent Example](https://github.com/KnechtionsConsulting/goal-agents-example) for how to do this in Kelos. Through out this article I will use specific tools in place of more generic ones because this is how we use it. Feel free to replace, in your head, linear with \<ticketing tool of choice>, \<slack with chat tool of choice>, \<prometheus or sentry with observability tool of choice>.

The following agents are involved:

1. [Scoreboard](https://github.com/KnechtionsConsulting/goal-agents-example/blob/main/deploy/goals/cronjobs.yaml#L3-L44)
1. [Planner](https://github.com/KnechtionsConsulting/goal-agents-example/blob/main/deploy/goals/planner-spawner.yaml) 
1. [Executor](https://github.com/KnechtionsConsulting/goal-agents-example/blob/main/deploy/goals/executor-spawner.yaml)
1. Ship Verifier
1. /go

The goal is to have a number or statistic that we can work towards, maintain, or improve. For example:

Lets say we want to find and remove N+1 queries. We would create a linear project describing the goal, how to measure it (preferably with a declarative script), and a Metric block. We would create a slack channel for discussion. To facilitate human and agentic collaboration.

```markdown
## Metric

- Signal: script:/nplus1_count.py
- Baseline: 100 on 2026-12-08
- Targe: 0
- Cadence: Daily
- Parallel: 5
- Dispatch: on-merge
- Gate: verified
```

Each day the scoreboard agent would measure the metric against the baseline. Then the planner would then propose a set of tasks or PRs that get us closer to the goal. A human reviews and makes sure the decisions/direction is correct. Gives the planner the go-ahead. A thread for each ticket is created. A human provides input where needed. Otherwise the executor goes to work, ships a PR. On each ticket created is a signal block:

```markdown
## Success Signal

- Signal: promql: sum(increase(nplus1queries{label="thing"}[7d])) or vector(0)
- Expect: <= 0
- Check: 7d
```

Our verifier will, after 7 days, check and make sure that this ticket has been met. If it fails, it will propose a new solution. 

This automatic verification of post merge verification really raises the bar and makes software development engineering rather than code crafting. 

In a pre-agentic world putting together the data to measure the success criteria of each individual ticket took equally long if not longer than writing the code. And you had to remember to go verify it. This is easier if you are working on web apps where metrics and user behavior alters immediately. However, one of the challenges of Anomalo, is that the feedback loop can be really long. A reasonable proportion of our customers use BYOC and run our software in their own cloud environment which means updates can lag. Even in our SaaS env it takes time to roll out to all the environments and because we work on data quality it can take days or weeks to see subtle changes in how checks run or ourmachine learning models behave. 

Being able tohave the verification happen automatically and report back to you becomes incredibly vital in this kind of operating environment. Otherwise there are too many tasks to juggle. And having that verifier be able to self-correct if it fails means that it can push forward without needing to wait for a human to think about how to proceed.

Since shipping Gravity goals we've seen an even greater increase in usage of kelos. We have about 10-11 goals running at any given time with about 5-7 PRs per goal a week flowing through them. 

## Considerations

We've written a fair number of these and there are two big things to think about. The first is quite reasonably picking the correct number or metric. An example, one of the impetuses for me to build this was a project I worked on to improve our CI pipeline speed. It was taking 20ish minutes for a PR to run all the tests, build, smoke test, etc. I was sick of that, and wanted it to go much, much faster. Like... 3-5 minutes. I spent about two weeks on this project. I iterated with claude a lot. I shipped north of 250 PRs to improve speed.

However, I realized early on I had competing metrics. One easy way to improve speed was to split things up and parallelize them. But that also came with a monetary cost paid in setup time, selection of tests, cost of compute, etc. The competing metric was cost. If we improved speed 50% but it cost us 60% more to run the tests was that worth it? Selecting an measuring across axis and multiple metrics, ensuring we don't over optimize is important here.

The second is that this works really well for bounded problem spaces. It doesn't solve what new product features you should build. It doesn't solve how to retain customers. However, it does do a really good job of working towards a specific quantifiable goal that you otherwise wouldn't have time to get to.

## Conclusion

Gravity Goals has let me do a lot more engineering work. I.e. being able to take something, quantify it, and then iterate towards that goal. Where as before measuring and pulling the data took a very long time with the help of agents it is near instantaneous. Being able to automatically verify if the PR did what it said it would, incredible. This means my work is more data driven than ever.

To quote Adam about a recent set of PRs: "This is so incredibly cool. With the exception of me having to review and approve the PRs the system basically fixed itself and verified that it actually did fix itself".

Self-healing systems are hard. Self-correcting ones are even harder. But agents made this a whole lot easier and make the system a lot more powerful.
