.class public final synthetic Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/util/function/Function;


# instance fields
.field public final synthetic $r8$classId:I


# direct methods
.method public synthetic constructor <init>(I)V
    .registers 2

    .line 0
    iput p1, p0, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final apply(Ljava/lang/Object;)Ljava/lang/Object;
    .registers 6

    iget p0, p0, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;->$r8$classId:I

    packed-switch p0, :pswitch_data_66

    goto :goto_44

    :pswitch_6
    check-cast p1, Lcom/etherealnymph/courseflow/Store$Todo;

    .line 208
    iget-boolean p0, p1, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    invoke-static {p0}, Ljava/lang/Boolean;->valueOf(Z)Ljava/lang/Boolean;

    move-result-object p0

    return-object p0

    .line 0
    :pswitch_f
    check-cast p1, Ljava/time/LocalDate;

    .line 1214
    new-instance p0, Ljava/util/ArrayList;

    invoke-direct {p0}, Ljava/util/ArrayList;-><init>()V

    return-object p0

    .line 0
    :pswitch_17
    check-cast p1, Ljava/lang/Integer;

    sget p0, Lcom/etherealnymph/courseflow/RichEditText;->$r8$clinit:I

    .line 642
    new-instance p0, Ljava/util/ArrayList;

    invoke-direct {p0}, Ljava/util/ArrayList;-><init>()V

    return-object p0

    .line 0
    :pswitch_21
    check-cast p1, Lcom/etherealnymph/courseflow/Store$Note;

    .line 225
    iget-wide p0, p1, Lcom/etherealnymph/courseflow/Store$Note;->updatedAt:J

    neg-long p0, p0

    invoke-static {p0, p1}, Ljava/lang/Long;->valueOf(J)Ljava/lang/Long;

    move-result-object p0

    return-object p0

    .line 0
    :pswitch_2b
    check-cast p1, Lcom/etherealnymph/courseflow/Store$Note;

    .line 224
    iget-boolean p0, p1, Lcom/etherealnymph/courseflow/Store$Note;->pinned:Z

    xor-int/lit8 p0, p0, 0x1

    invoke-static {p0}, Ljava/lang/Boolean;->valueOf(Z)Ljava/lang/Boolean;

    move-result-object p0

    return-object p0

    .line 0
    :pswitch_36
    check-cast p1, Lcom/etherealnymph/courseflow/Store$Holiday;

    .line 159
    iget-object p0, p1, Lcom/etherealnymph/courseflow/Store$Holiday;->date:Ljava/lang/String;

    return-object p0

    .line 0
    :pswitch_3b
    check-cast p1, Lcom/etherealnymph/courseflow/Store$Todo;

    .line 55
    iget-boolean p0, p1, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    invoke-static {p0}, Ljava/lang/Boolean;->valueOf(Z)Ljava/lang/Boolean;

    move-result-object p0

    return-object p0

    .line 0
    :goto_44
    check-cast p1, Lcom/etherealnymph/courseflow/Store$Todo;

    .line 209
    iget-boolean p0, p1, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    const-wide/16 v0, 0x0

    if-eqz p0, :cond_56

    iget-wide v2, p1, Lcom/etherealnymph/courseflow/Store$Todo;->doneAt:J

    cmp-long p0, v2, v0

    if-nez p0, :cond_54

    iget-wide v2, p1, Lcom/etherealnymph/courseflow/Store$Todo;->createdAt:J

    :cond_54
    neg-long p0, v2

    goto :goto_61

    .line 210
    :cond_56
    iget-wide p0, p1, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    cmp-long v0, p0, v0

    if-nez v0, :cond_61

    const-wide p0, 0x7fffffffffffffffL

    .line 209
    :cond_61
    :goto_61
    invoke-static {p0, p1}, Ljava/lang/Long;->valueOf(J)Ljava/lang/Long;

    move-result-object p0

    return-object p0

    :pswitch_data_66
    .packed-switch 0x0
        :pswitch_3b
        :pswitch_36
        :pswitch_2b
        :pswitch_21
        :pswitch_17
        :pswitch_f
        :pswitch_6
    .end packed-switch
.end method
