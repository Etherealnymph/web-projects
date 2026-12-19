.class public final synthetic Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda11;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/util/function/Predicate;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(ILjava/lang/Object;)V
    .registers 3

    .line 0
    iput p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda11;->$r8$classId:I

    iput-object p2, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda11;->f$0:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final test(Ljava/lang/Object;)Z
    .registers 3

    iget v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda11;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda11;->f$0:Ljava/lang/Object;

    packed-switch v0, :pswitch_data_50

    goto :goto_42

    :pswitch_8
    check-cast p0, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    check-cast p1, Lcom/etherealnymph/courseflow/Store$Session;

    .line 652
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    invoke-virtual {p1, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    return p0

    .line 0
    :pswitch_15
    check-cast p0, Lcom/etherealnymph/courseflow/Store$Note;

    check-cast p1, Lcom/etherealnymph/courseflow/Store$Note;

    .line 393
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Note;->id:Ljava/lang/String;

    if-nez p1, :cond_1f

    const/4 p0, 0x0

    goto :goto_25

    :cond_1f
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Note;->id:Ljava/lang/String;

    invoke-virtual {p1, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    :goto_25
    return p0

    .line 0
    :pswitch_26
    check-cast p0, Lcom/etherealnymph/courseflow/Store$Holiday;

    check-cast p1, Lcom/etherealnymph/courseflow/Store$Holiday;

    sget v0, Lcom/etherealnymph/courseflow/MainActivity;->$r8$clinit:I

    .line 727
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Holiday;->date:Ljava/lang/String;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Holiday;->date:Ljava/lang/String;

    invoke-virtual {p1, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    return p0

    .line 0
    :pswitch_35
    check-cast p0, Lcom/etherealnymph/courseflow/Store$Alarm;

    check-cast p1, Lcom/etherealnymph/courseflow/Store$Alarm;

    .line 443
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    invoke-virtual {p1, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    return p0

    .line 0
    :goto_42
    check-cast p0, Lcom/etherealnymph/courseflow/Store$Todo;

    check-cast p1, Lcom/etherealnymph/courseflow/Store$Todo;

    .line 487
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    invoke-virtual {p1, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    return p0

    nop

    :pswitch_data_50
    .packed-switch 0x0
        :pswitch_35
        :pswitch_26
        :pswitch_15
        :pswitch_8
    .end packed-switch
.end method
