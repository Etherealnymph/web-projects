.class public final synthetic Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/MainActivity;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 2

    iget v0, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda6;->f$0:Lcom/etherealnymph/courseflow/MainActivity;

    packed-switch v0, :pswitch_data_38

    goto :goto_34

    :pswitch_8
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->loadSemesterTimetable()V

    return-void

    :pswitch_c
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->exportTimetable()V

    return-void

    :pswitch_10
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->importTimetable()V

    return-void

    :pswitch_14
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->importTodoList()V

    return-void

    :pswitch_18
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->importNotes()V

    return-void

    :pswitch_1c
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->exportNotes()V

    return-void

    :pswitch_20
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->testNotification()V

    return-void

    :pswitch_24
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->openExactAlarmSettings()V

    return-void

    :pswitch_28
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->openNotificationSettings()V

    return-void

    :pswitch_2c
    invoke-static {p0}, Lcom/etherealnymph/courseflow/MainActivity;->$r8$lambda$XMq2hyIEEGkCnUNHpAZvwbqQZbM(Lcom/etherealnymph/courseflow/MainActivity;)V

    return-void

    :pswitch_30
    invoke-static {p0}, Lcom/etherealnymph/courseflow/MainActivity;->$r8$lambda$dKPC2B8uKZj11VSXk8iGLSrYnuY(Lcom/etherealnymph/courseflow/MainActivity;)V

    return-void

    .line 183
    :goto_34
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->slotManager(Lcom/etherealnymph/courseflow/MainActivity;)V

    return-void

    :pswitch_data_38
    .packed-switch 0x0
        :pswitch_30
        :pswitch_2c
        :pswitch_28
        :pswitch_24
        :pswitch_20
        :pswitch_1c
        :pswitch_18
        :pswitch_14
        :pswitch_10
        :pswitch_c
        :pswitch_8
    .end packed-switch
.end method
