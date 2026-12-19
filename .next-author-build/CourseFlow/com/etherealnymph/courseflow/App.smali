.class public Lcom/etherealnymph/courseflow/App;
.super Landroid/app/Application;
.source "SourceFile"


# instance fields
.field private exact:Z


# direct methods
.method public constructor <init>()V
    .registers 1

    .line 5
    invoke-direct {p0}, Landroid/app/Application;-><init>()V

    return-void
.end method


# virtual methods
.method public final onCreate()V
    .registers 1

    .line 10
    invoke-super {p0}, Landroid/app/Application;->onCreate()V

    .line 11
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/App;->restoreReminders()V

    return-void
.end method

.method final onReturnToApp()V
    .registers 3

    .line 22
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->canScheduleExact(Landroid/content/Context;)Z

    move-result v0

    iget-boolean v1, p0, Lcom/etherealnymph/courseflow/App;->exact:Z

    if-eq v0, v1, :cond_b

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/App;->restoreReminders()V

    :cond_b
    return-void
.end method

.method final restoreReminders()V
    .registers 2

    .line 15
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->canScheduleExact(Landroid/content/Context;)Z

    move-result v0

    iput-boolean v0, p0, Lcom/etherealnymph/courseflow/App;->exact:Z

    .line 16
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->rescheduleAll(Landroid/content/Context;)V

    .line 17
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->scheduleAll(Landroid/content/Context;)V

    return-void
.end method
