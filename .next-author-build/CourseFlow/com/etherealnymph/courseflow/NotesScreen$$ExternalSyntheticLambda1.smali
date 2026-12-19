.class public final synthetic Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda1;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/util/Comparator;


# instance fields
.field public final synthetic $r8$classId:I


# direct methods
.method public synthetic constructor <init>(I)V
    .registers 2

    .line 0
    iput p1, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda1;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final compare(Ljava/lang/Object;Ljava/lang/Object;)I
    .registers 5

    iget p0, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda1;->$r8$classId:I

    packed-switch p0, :pswitch_data_30

    goto :goto_20

    :pswitch_6
    check-cast p1, Lcom/etherealnymph/courseflow/PrivateVault$Secret;

    check-cast p2, Lcom/etherealnymph/courseflow/PrivateVault$Secret;

    .line 650
    iget-wide v0, p2, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->updatedAt:J

    iget-wide p0, p1, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->updatedAt:J

    invoke-static {v0, v1, p0, p1}, Ljava/lang/Long;->compare(JJ)I

    move-result p0

    return p0

    .line 0
    :pswitch_13
    check-cast p1, Lcom/etherealnymph/courseflow/PrivateVault$Secret;

    check-cast p2, Lcom/etherealnymph/courseflow/PrivateVault$Secret;

    .line 542
    iget-wide v0, p2, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->updatedAt:J

    iget-wide p0, p1, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->updatedAt:J

    invoke-static {v0, v1, p0, p1}, Ljava/lang/Long;->compare(JJ)I

    move-result p0

    return p0

    .line 0
    :goto_20
    check-cast p1, Lcom/etherealnymph/courseflow/PrivateVault$Secret;

    check-cast p2, Lcom/etherealnymph/courseflow/PrivateVault$Secret;

    sget p0, Lcom/etherealnymph/courseflow/PrivateVault;->$r8$clinit:I

    .line 82
    iget-wide v0, p2, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->updatedAt:J

    iget-wide p0, p1, Lcom/etherealnymph/courseflow/PrivateVault$Secret;->updatedAt:J

    invoke-static {v0, v1, p0, p1}, Ljava/lang/Long;->compare(JJ)I

    move-result p0

    return p0

    nop

    :pswitch_data_30
    .packed-switch 0x0
        :pswitch_13
        :pswitch_6
    .end packed-switch
.end method
