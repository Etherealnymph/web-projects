.class public Lcom/etherealnymph/courseflow/ClockAlarmReceiver;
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
    .registers 6

    if-nez p2, :cond_3

    return-void

    :cond_3
    const-string p0, "alarm_id"

    .line 12
    invoke-virtual {p2, p0}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    if-nez p0, :cond_c

    return-void

    .line 14
    :cond_c
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Store;->get(Landroid/content/Context;)Lcom/etherealnymph/courseflow/Store;

    move-result-object v0

    .line 16
    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->alarms:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :cond_18
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_2d

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$Alarm;

    .line 17
    iget-object v2, v1, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    invoke-virtual {v2, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_18

    goto :goto_2e

    :cond_2d
    const/4 v1, 0x0

    :goto_2e
    if-nez v1, :cond_31

    return-void

    :cond_31
    const-string v0, "courseflow.ACTION_CLOCK_DISMISS"

    .line 23
    invoke-virtual {p2}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_5b

    .line 24
    const-class p2, Landroid/app/NotificationManager;

    invoke-virtual {p1, p2}, Landroid/content/Context;->getSystemService(Ljava/lang/Class;)Ljava/lang/Object;

    move-result-object p2

    check-cast p2, Landroid/app/NotificationManager;

    if-eqz p2, :cond_4e

    .line 25
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->code(Ljava/lang/String;)I

    move-result p0

    invoke-virtual {p2, p0}, Landroid/app/NotificationManager;->cancel(I)V

    .line 26
    :cond_4e
    sget p0, Lcom/etherealnymph/courseflow/AlarmRingService;->$r8$clinit:I

    .line 71
    :try_start_50
    new-instance p0, Landroid/content/Intent;

    const-class p2, Lcom/etherealnymph/courseflow/AlarmRingService;

    invoke-direct {p0, p1, p2}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    invoke-virtual {p1, p0}, Landroid/content/Context;->stopService(Landroid/content/Intent;)Z
    :try_end_5a
    .catch Ljava/lang/Exception; {:try_start_50 .. :try_end_5a} :catch_5a

    :catch_5a
    return-void

    .line 29
    :cond_5b
    iget-boolean p0, v1, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    if-eqz p0, :cond_86

    const-string p0, "courseflow.ACTION_CLOCK"

    invoke-virtual {p2}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-eqz p0, :cond_86

    const-string p0, "alarm_repeat_index"

    const/4 v0, 0x0

    .line 30
    invoke-virtual {p2, p0, v0}, Landroid/content/Intent;->getIntExtra(Ljava/lang/String;I)I

    move-result p0

    .line 175
    invoke-static {p1, v1}, Lcom/etherealnymph/courseflow/AlarmRingService;->start(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;)V

    const/4 p2, 0x1

    add-int/2addr p0, p2

    .line 32
    iget v0, v1, Lcom/etherealnymph/courseflow/Store$Alarm;->repeatCount:I

    invoke-static {p2, v0}, Ljava/lang/Math;->max(II)I

    move-result p2

    if-ge p0, p2, :cond_83

    .line 33
    invoke-static {p1, v1, p0}, Lcom/etherealnymph/courseflow/Pickers;->scheduleRepeat(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;I)V

    goto :goto_86

    .line 35
    :cond_83
    invoke-static {p1, v1}, Lcom/etherealnymph/courseflow/Pickers;->schedule(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;)V

    :cond_86
    :goto_86
    return-void
.end method
