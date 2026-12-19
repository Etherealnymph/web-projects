.class public Lcom/etherealnymph/courseflow/TodoAlarmReceiver;
.super Landroid/content/BroadcastReceiver;
.source "SourceFile"


# direct methods
.method public constructor <init>()V
    .registers 1

    .line 8
    invoke-direct {p0}, Landroid/content/BroadcastReceiver;-><init>()V

    return-void
.end method


# virtual methods
.method public final onReceive(Landroid/content/Context;Landroid/content/Intent;)V
    .registers 8

    if-nez p2, :cond_3

    return-void

    :cond_3
    const-string p0, "todo_id"

    .line 13
    invoke-virtual {p2, p0}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    if-nez p0, :cond_c

    return-void

    .line 15
    :cond_c
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Store;->get(Landroid/content/Context;)Lcom/etherealnymph/courseflow/Store;

    move-result-object v0

    .line 17
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :cond_18
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_2d

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Todo;

    .line 18
    iget-object v3, v2, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    invoke-virtual {v3, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-eqz v3, :cond_18

    goto :goto_2e

    :cond_2d
    const/4 v2, 0x0

    :goto_2e
    if-nez v2, :cond_31

    return-void

    :cond_31
    const-string p0, "courseflow.ACTION_TODO_DONE"

    .line 25
    invoke-virtual {p2}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-eqz p0, :cond_4d

    const/4 p0, 0x1

    .line 26
    iput-boolean p0, v2, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    .line 27
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v3

    iput-wide v3, v2, Lcom/etherealnymph/courseflow/Store$Todo;->doneAt:J

    .line 28
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 29
    invoke-static {p1, v2}, Lcom/etherealnymph/courseflow/Pickers;->cancel(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;)V

    return-void

    :cond_4d
    const-string p0, "courseflow.ACTION_TODO_ALARM"

    .line 33
    invoke-virtual {p2}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-eqz p0, :cond_6a

    iget-boolean p0, v2, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-nez p0, :cond_6a

    const-string p0, "reminder_kind"

    .line 34
    invoke-virtual {p2, p0}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    if-nez p0, :cond_67

    const-string p0, "due"

    .line 36
    :cond_67
    invoke-static {p1, v2, p0}, Lcom/etherealnymph/courseflow/Pickers;->showNotification(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;Ljava/lang/String;)V

    :cond_6a
    return-void
.end method
