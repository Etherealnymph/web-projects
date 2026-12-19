.class public final synthetic Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda2;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/util/function/ToLongFunction;


# instance fields
.field public final synthetic $r8$classId:I


# direct methods
.method public synthetic constructor <init>(I)V
    .registers 2

    .line 0
    iput p1, p0, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda2;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final applyAsLong(Ljava/lang/Object;)J
    .registers 2

    iget p0, p0, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda2;->$r8$classId:I

    packed-switch p0, :pswitch_data_12

    goto :goto_b

    :pswitch_6
    check-cast p1, Lcom/etherealnymph/courseflow/Store$Todo;

    .line 55
    iget-wide p0, p1, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    return-wide p0

    .line 0
    :goto_b
    check-cast p1, Lcom/etherealnymph/courseflow/Store$Recording;

    sget p0, Lcom/etherealnymph/courseflow/RecordingsScreen;->$r8$clinit:I

    .line 85
    iget-wide p0, p1, Lcom/etherealnymph/courseflow/Store$Recording;->createdAt:J

    return-wide p0

    :pswitch_data_12
    .packed-switch 0x0
        :pswitch_6
    .end packed-switch
.end method
